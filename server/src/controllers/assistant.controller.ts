import { findGuide } from '../services/app-guide.js'
import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { answerAssistant } from '../services/assistant.service.js'
import { getAssistantAiStatus, interpretAssistantQuestion } from '../services/assistant-ai.service.js'
import { routeWithGeminiTools } from '../services/assistant-tool-router.service.js'
import { cancelProposal, detectActionProposal, executeProposal } from '../services/assistant-actions.service.js'
import { detectAutomationProposal, executeAutomationProposal } from '../services/assistant-automation.service.js'

const questionSchema=z.object({question:z.string().trim().min(2).max(500)})

export async function askAssistant(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const parsed=questionSchema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:parsed.error.issues[0]?.message??'Pergunta inválida.'})

  await prisma.assistantMessage.create({data:{userId,role:'user',content:parsed.data.question}})
  const normalized=parsed.data.question.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const help = findGuide(parsed.data.question)
  const actionRequested=!help && /\b(crie|criar|adicione|adicionar|registre|registrar|agende|agendar|lembre|lembrar|diariamente|semanalmente)\b|\btod[oa]s?\s+(dia|semana|segunda|terca|quarta|quinta|sexta|sabado|domingo)/.test(normalized)
  const localResult=help ? { intent: 'app.help', answer: `${help.description} ${help.example}`, evidence: [{ label: help.name, value: 'Abrir explicação', path: help.path }], suggestions: ['Como começar no LifeTracker?', 'Como usar os hábitos?', 'Qual a diferença entre tarefas e metas?'] } : actionRequested?null:await answerAssistant(userId,parsed.data.question)
  const automationProposal=actionRequested?await detectAutomationProposal(userId,parsed.data.question):null
  if(automationProposal){
    const content='Revise a automação abaixo antes de confirmar. Ela ainda não foi criada.'
    const assistant=await prisma.assistantMessage.create({
      data:{userId,role:'assistant',content,intent:'automation.preview',evidenceJson:JSON.stringify([])}
    })
    return res.json({
      answer:content,intent:'automation.preview',evidence:[],suggestions:[],
      messageId:assistant.id,source:'gemini-action',toolsUsed:[],ai:null,
      actionProposal:{...automationProposal,actionType:'create_automation',items:[{actionType:'create_automation',title:automationProposal.title,description:automationProposal.description,fields:automationProposal.fields}]},
    })
  }

  const actionProposal=actionRequested?await detectActionProposal(userId,parsed.data.question):null
  if(actionProposal){
    const content=`Revise os dados abaixo antes de confirmar. Nada foi gravado ainda.`
    const assistant=await prisma.assistantMessage.create({
      data:{userId,role:'assistant',content,intent:'action.preview',evidenceJson:JSON.stringify([])}
    })
    return res.json({
      answer:content,
      intent:'action.preview',
      evidence:[],
      suggestions:[],
      messageId:assistant.id,
      source:'gemini-action',
      toolsUsed:[],
      ai:null,
      actionProposal,
    })
  }
  let result=localResult??await answerAssistant(userId,parsed.data.question)
  let source:'gemini-tools'|'gemini-router'|'deterministic'='deterministic'
  let aiInterpretation:null|Awaited<ReturnType<typeof interpretAssistantQuestion>>=null
  let toolsUsed:string[]=[]

  // Gratuito primeiro: perguntas simples continuam 100% locais.
  if(result.intent==='unknown'){
    const toolResult=await routeWithGeminiTools(userId,parsed.data.question)
    if(toolResult){
      result={
        answer:toolResult.answer,
        evidence:toolResult.evidence,
        intent:toolResult.intent,
        suggestions:toolResult.suggestions,
      }
      source='gemini-tools'
      toolsUsed=toolResult.tools
    }else{
      // Fallback mais barato/simples para uma única intenção conhecida.
      aiInterpretation=await interpretAssistantQuestion(parsed.data.question)
      if(aiInterpretation?.canonicalQuestion){
        result=await answerAssistant(userId,aiInterpretation.canonicalQuestion)
        source='gemini-router'
      }
    }
  }
  const assistant=await prisma.assistantMessage.create({
    data:{userId,role:'assistant',content:result.answer,intent:result.intent,evidenceJson:JSON.stringify(result.evidence)}
  })
  return res.json({...result,messageId:assistant.id,source,toolsUsed,ai:aiInterpretation?{confidence:aiInterpretation.confidence}:null})
}

export async function assistantHistory(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const messages=(await prisma.assistantMessage.findMany({where:{userId},orderBy:{createdAt:'desc'},take:100})).reverse()
  return res.json({messages:messages.map(m=>({id:m.id,role:m.role,content:m.content,intent:m.intent,evidence:m.evidenceJson?JSON.parse(m.evidenceJson):[],createdAt:m.createdAt}))})
}

export async function clearAssistantHistory(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  await prisma.assistantMessage.deleteMany({where:{userId}})
  return res.status(204).send()
}


export function assistantStatus(_req:Request,res:Response){
  return res.json(getAssistantAiStatus())
}


export async function confirmAssistantAction(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  try{
    const proposal=await prisma.assistantActionProposal.findFirst({where:{id:routeId(req),userId}})
    const result=proposal?.actionType==='create_automation'
      ? await executeAutomationProposal(userId,routeId(req))
      : await executeProposal(userId,routeId(req))
    const evidence=('results' in result ? result.results : [{label:result.label,path:result.path}]).map(item=>({label:item.label,value:'Concluído',path:item.path}))
    const assistant=await prisma.assistantMessage.create({
      data:{userId,role:'assistant',content:`${result.label} com sucesso.`,intent:'action.executed',evidenceJson:JSON.stringify(evidence)}
    })
    return res.json({messageId:assistant.id,answer:`${result.label} com sucesso.`,path:result.path,evidence})
  }catch(error){
    const code=error instanceof Error?error.message:''
    if(code==='PROPOSAL_NOT_FOUND')return res.status(404).json({message:'Proposta não encontrada.'})
    if(code==='PROPOSAL_EXPIRED')return res.status(410).json({message:'Esta proposta expirou. Faça o pedido novamente.'})
    if(code==='PROPOSAL_NOT_PENDING')return res.status(409).json({message:'Esta proposta já foi confirmada, cancelada ou expirou.'})
    throw error
  }
}

export async function cancelAssistantAction(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const cancelled=await cancelProposal(userId,routeId(req))
  if(!cancelled)return res.status(409).json({message:'A proposta não está mais pendente.'})
  return res.status(204).send()
}
