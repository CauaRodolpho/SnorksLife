import { parseRule, looksLikeRule, isRewardReply, completeRule } from '../intelligence/rules/engine.js'
import { executeActivityRule, prepareActivityRule } from '../intelligence/rules/service.js'
import { canonicalAction, isConditionalRequest, parseReadingRule, isConditionalFollowup, resolveConditionalFollowup } from '../intelligence/intent/intent.js'
import { prepareReadingRule, executeReadingRule } from '../intelligence/intent/reading-rules.service.js'
import { generatePublicReply } from '../intelligence/providers/gemini.provider.js'
import { findGuide } from '../services/app-guide.js'
import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { answerAssistant, type AssistantAnswer } from '../services/assistant.service.js'
import { getAssistantAiStatus } from '../services/assistant-ai.service.js'
import { routeWithGeminiTools } from '../services/assistant-tool-router.service.js'
import { cancelProposal, detectActionProposal, executeProposal } from '../services/assistant-actions.service.js'
import { detectAutomationProposal, executeAutomationProposal } from '../services/assistant-automation.service.js'

import { isExplicitAction, isRecurringRequest, hasUnsupportedPeriod } from '../intelligence/context/safe-query.js'

import { makePresentation, readPresentation } from '../intelligence/presentation/response.js'
import { getBriefing } from '../intelligence/insights/briefing.service.js'
import { planDay, isPlanningRequest } from '../intelligence/planning/plan.service.js'
import { productivityAgent } from '../intelligence/agents/productivity.agent.js'
import { libraryAgent } from '../intelligence/agents/library.agent.js'
import { fitnessAgent } from '../intelligence/agents/fitness.agent.js'
import { nutritionAgent } from '../intelligence/agents/nutrition.agent.js'
import { financeAgent } from '../intelligence/agents/finance.agent.js'
import { conversationIntent, isPublicFollowup, publicFollowup } from '../intelligence/orchestrator/conversation-intent.js'
import { planQuery } from '../intelligence/orchestrator/query-plan.js'

import { defaultConversation, isFollowup, resolveFollowup } from '../intelligence/memory/context.js'

const conversationSchema=z.string().regex(/^(?:default|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i).default(defaultConversation)
const questionSchema=z.object({question:z.string().trim().min(2).max(500),conversationId:conversationSchema,useContext:z.boolean().default(true)})

export async function askAssistant(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const parsed=questionSchema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:parsed.error.issues[0]?.message??'Pergunta inválida.'})

  const { conversationId, useContext, question: original } = parsed.data
  const previous = useContext && (isFollowup(original)||isPublicFollowup(original))
    ? await prisma.assistantMessage.findFirst({where:{userId,conversationId,role:'user'},orderBy:{createdAt:'desc'},select:{content:true}})
    : null
  let question=canonicalAction(resolveFollowup(original,previous&&conversationIntent(previous.content).kind==='personal'?previous.content:null))
  if(useContext&&isConditionalFollowup(original)){
    const recent=await prisma.assistantMessage.findMany({where:{userId,conversationId},orderBy:{createdAt:'desc'},take:2,select:{role:true,intent:true,content:true}})
    if(recent[0]?.role==='assistant'&&recent[0].intent==='automation.clarify'&&recent[1]?.role==='user')question=resolveConditionalFollowup(original,recent[1].content)
  }
  let partial=null
  if(useContext&&isRewardReply(original)){
    const recent=await prisma.assistantMessage.findMany({where:{userId,conversationId},orderBy:{createdAt:'desc'},take:2,select:{role:true,intent:true,content:true}})
    if(recent[0]?.role==='assistant'&&recent[0].intent==='activity.clarify'&&recent[1]?.role==='user')partial=completeRule(recent[1].content,original)
  }
  await prisma.assistantMessage.create({data:{userId,conversationId,role:'user',content:original}})
  // Conditional intent takes precedence over single-module queries, even with typos.
  const spec=partial??parseRule(question)
  if(spec||(!parseReadingRule(question)&&looksLikeRule(question))){
    const actionProposal=spec?await prepareActivityRule(userId,conversationId,spec):undefined
    const content=spec?(spec.reward.kind==='save'||spec.reward.kind==='percent'
      ?'Ao completar cada ciclo, vou pedir sua confirmação em Automações. Escolha uma meta de economia e confirme somente depois de guardar o dinheiro. Nenhum valor foi movimentado.'
      :'Ao completar o ciclo, a ação indicada abaixo será executada. Revise e confirme para ativar.')
      :'Qual é a quantidade e o que deve acontecer depois? Posso combinar flexões, agachamentos, páginas e minutos de estudo para criar uma tarefa ou pedir a confirmação de uma economia. Nada foi alterado.'
    const intent=spec?'activity.preview':'activity.clarify'
    const assistant=await prisma.assistantMessage.create({data:{userId,conversationId,role:'assistant',content,intent,evidenceJson:'[]'}})
    return res.json({answer:content,intent,evidence:[],suggestions:spec?[]:['A cada 30 flexões, guardar 10 reais no cofrinho','Quando eu estudar 2 horas, crie uma tarefa para descansar'],messageId:assistant.id,source:'deterministic',toolsUsed:[],ai:null,actionProposal})
  }
  if(isConditionalRequest(question)){
    const rule=parseReadingRule(question)
    const actionProposal=rule?await prepareReadingRule(userId,conversationId,rule):undefined
    const content=rule?`Entendi! Você quer associar a leitura a uma tarefa: a cada ${rule.pages} páginas, vou criar a atividade “${rule.taskTitle}”. Registre as páginas na Biblioteca. Revise a regra e confirme para ativar. Nada foi criado ainda.`
      :'Entendi que você quer uma automação condicional, não um relatório. Por enquanto posso criar uma tarefa a cada quantidade de páginas lidas. Informe a quantidade e a atividade (ou complete a informação que falta), por exemplo: “Sempre que eu ler 10 páginas, vou fazer 20 flexões”. Nada foi alterado.'
    const intent=rule?'automation.reading.preview':'automation.clarify'
    const assistant=await prisma.assistantMessage.create({data:{userId,conversationId,role:'assistant',content,intent,evidenceJson:'[]'}})
    return res.json({answer:content,intent,evidence:[],suggestions:rule?[]:['Sempre que eu ler 10 páginas, vou fazer 20 flexões'],messageId:assistant.id,source:'deterministic',toolsUsed:[],ai:null,...(actionProposal?{actionProposal}:{})})
  }
  const help = findGuide(question)
  const actionRequested=!help && isExplicitAction(question)
  const localResult=help ? { intent: 'app.help', answer: `${help.description} ${help.example}`, evidence: [{ label: help.name, value: 'Abrir explicação', path: help.path }], suggestions: ['Como começar no SnorksLife?', 'Como usar os hábitos?', 'Qual a diferença entre tarefas e metas?'] } : null
  const automationProposal=actionRequested && isRecurringRequest(question)?await detectAutomationProposal(userId,question,conversationId):null
  if(automationProposal){
    const content='Revise a automação abaixo antes de confirmar. Ela ainda não foi criada.'
    const assistant=await prisma.assistantMessage.create({
      data:{userId,conversationId,role:'assistant',content,intent:'automation.preview',evidenceJson:JSON.stringify([])}
    })
    return res.json({
      answer:content,intent:'automation.preview',evidence:[],suggestions:[],
      messageId:assistant.id,source:'deterministic',toolsUsed:[],ai:null,
      actionProposal:{...automationProposal,actionType:'create_automation',items:[{actionType:'create_automation',title:automationProposal.title,description:automationProposal.description,fields:automationProposal.fields}]},
    })
  }

  const actionProposal=actionRequested && !isRecurringRequest(question)?await detectActionProposal(userId,question,conversationId):null
  if(actionProposal){
    const content=`Revise os dados abaixo antes de confirmar. Nada foi gravado ainda.`
    const assistant=await prisma.assistantMessage.create({
      data:{userId,conversationId,role:'assistant',content,intent:'action.preview',evidenceJson:JSON.stringify([])}
    })
    return res.json({
      answer:content,
      intent:'action.preview',
      evidence:[],
      suggestions:[],
      messageId:assistant.id,
      source:'deterministic',
      toolsUsed:[],
      ai:null,
      actionProposal,
    })
  }
  const intent=publicFollowup(original,previous?.content??null)??conversationIntent(question)
  const planning=!localResult&&!actionRequested&&isPlanningRequest(question)
  const personal=intent.kind==='personal'||(Boolean(previous)&&question!==original&&conversationIntent(previous!.content).kind==='personal')
  const agentResult=!localResult&&!actionRequested&&(personal||planning)
    ? (await financeAgent(userId,question)??(!hasUnsupportedPeriod(question)?(await planDay(userId,question)??await fitnessAgent(userId,question)??await nutritionAgent(userId,question)??await libraryAgent(userId,question)??await productivityAgent(userId,question)):null)):null
  let result: AssistantAnswer
  let source:'gemini-tools'|'gemini-chat'|'deterministic'='deterministic'
  let toolsUsed:string[]=[]
  if (localResult) {
    result=localResult
  } else if (actionRequested) {
    result={intent:'action.clarify',answer:'Ainda não entendi todos os dados para preparar essa ação. Nada foi alterado. Tente um dos formatos abaixo ou use o formulário do módulo.',evidence:[],suggestions:['Crie uma tarefa para estudar amanhã às 18h.','Registre R$ 50 de mercado como despesa hoje.','Toda segunda e quarta às 18h me lembre de estudar.']}
  } else if (agentResult) {
    result=agentResult
  } else if (personal && hasUnsupportedPeriod(question)) {
    result={intent:'query.clarify',answer:'Ainda não consigo comparar períodos anteriores com precisão pelo chat. Posso consultar seus registros de hoje, resumir os últimos 7 ou 30 dias ou abrir os relatórios.',evidence:[{label:'Relatórios',value:'Abrir',path:'/analytics'}],suggestions:['Como foi minha semana no geral?','Quanto gastei este mês?']}
  } else if(intent.kind==='public'){
    const generated=await generatePublicReply(intent.prompt)
    if(generated)source='gemini-chat'
    result={intent:'conversation.public',answer:generated??intent.fallback,evidence:[],suggestions:[]}
  } else if(intent.kind==='local'){
    result={intent:'conversation.calculation',answer:intent.answer,evidence:[],suggestions:[]}
  } else if(!personal&&!planning){
    result={intent:'conversation.clarify',answer:'Me conta um pouco mais do que você quer fazer. Quer conversar sobre o assunto, consultar seus registros ou organizar alguma atividade? ',evidence:[],suggestions:[]}
  } else {
    if(/contas[?.!]*$/i.test(question)&&intent.kind==='personal')question='Resumo finanças semana'
    const multi=planQuery(question).prefersTools
    let toolResult=multi?await routeWithGeminiTools(userId,question):null
    if (toolResult) {
      result={answer:toolResult.answer,intent:toolResult.intent,evidence:toolResult.evidence,suggestions:toolResult.suggestions}
    } else {
      result=await answerAssistant(userId,question)
      if (result.intent==='unknown' && !multi) {
        toolResult=await routeWithGeminiTools(userId,question)
        if(toolResult)result=toolResult
      }
    }
    if(toolResult){ source=toolResult.source; toolsUsed=toolResult.tools }

  }
  const presentation=makePresentation(result.answer,result.chart)
  const assistant=await prisma.assistantMessage.create({
    data:{userId,conversationId,role:'assistant',content:result.answer,intent:result.intent,evidenceJson:JSON.stringify(result.evidence),presentationJson:JSON.stringify(presentation)}
  })
  return res.json({...result,presentation,messageId:assistant.id,source,toolsUsed,ai:null})
}

export async function assistantBriefing(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const period=z.enum(['day','week','month']).default('day').safeParse(req.query.period)
  if(!period.success)return res.status(400).json({message:'Período inválido.'})
  return res.json(await getBriefing(userId,period.data))
}
export async function assistantConversations(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const groups=await prisma.assistantMessage.groupBy({by:['conversationId'],where:{userId},_max:{createdAt:true},orderBy:{_max:{createdAt:'desc'}},take:50})
  const conversations=await Promise.all(groups.map(async group=>{
    const first=await prisma.assistantMessage.findFirst({where:{userId,conversationId:group.conversationId,role:'user'},orderBy:{createdAt:'asc'},select:{content:true}})
    return {id:group.conversationId,title:first?.content.slice(0,70)??'Conversa',updatedAt:group._max.createdAt}
  }))
  return res.json({conversations})
}

export async function assistantHistory(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const session=conversationSchema.safeParse(req.query.conversationId)
  if(!session.success)return res.status(400).json({message:'Conversa inválida.'})
  const messages=(await prisma.assistantMessage.findMany({where:{userId,conversationId:session.data},orderBy:{createdAt:'desc'},take:100})).reverse()
  return res.json({messages:messages.map(m=>({id:m.id,role:m.role,content:m.content,intent:m.intent,evidence:m.evidenceJson?JSON.parse(m.evidenceJson):[],createdAt:m.createdAt,presentation:readPresentation(m.presentationJson)}))})
}

export async function clearAssistantHistory(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const session=conversationSchema.safeParse(req.query.conversationId)
  if(!session.success)return res.status(400).json({message:'Conversa inválida.'})
  await prisma.$transaction([
    prisma.assistantMessage.deleteMany({where:{userId,conversationId:session.data}}),
    prisma.assistantActionProposal.updateMany({where:{userId,conversationId:session.data,status:'pending'},data:{status:'cancelled',cancelledAt:new Date()}})
  ])
  return res.status(204).send()
}


export function assistantStatus(_req:Request,res:Response){
  return res.json(getAssistantAiStatus())
}


export async function confirmAssistantAction(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  try{
    const proposal=await prisma.assistantActionProposal.findFirst({where:{id:routeId(req),userId}})
    const result=proposal?.actionType==='create_activity_rule'?await executeActivityRule(userId,routeId(req)):proposal?.actionType==='create_reading_rule' ? await executeReadingRule(userId,routeId(req)) : proposal?.actionType==='create_automation'
      ? await executeAutomationProposal(userId,routeId(req))
      : await executeProposal(userId,routeId(req))
    const evidence=('results' in result ? result.results : [{label:result.label,path:result.path}]).map(item=>({label:item.label,value:'Concluído',path:item.path}))
    const assistant=await prisma.assistantMessage.create({
      data:{userId,conversationId:proposal?.conversationId??defaultConversation,role:'assistant',content:`${result.label} com sucesso.`,intent:'action.executed',evidenceJson:JSON.stringify(evidence)}
    })
    return res.json({messageId:assistant.id,answer:`${result.label} com sucesso.`,path:result.path,evidence})
  }catch(error){
    const code=error instanceof Error?error.message:''
    if(code==='ACTIVITY_LIMIT')return res.status(409).json({message:'Limite de 20 regras de atividade atingido.'})
    if(code==='READING_RULE_LIMIT')return res.status(409).json({message:'Limite de 20 regras de leitura. Remova uma regra antes de criar outra.'})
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


const focusSchema=z.enum(['balanced','reading','fitness','study','organization'])
export async function assistantPreference(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const setting=await prisma.userSettings.findUnique({where:{userId},select:{assistantFocus:true}})
  return res.json({focus:focusSchema.safeParse(setting?.assistantFocus).data??'balanced'})
}
export async function updateAssistantPreference(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const focus=focusSchema.safeParse(req.body?.focus)
  if(!focus.success)return res.status(400).json({message:'Preferência inválida.'})
  await prisma.userSettings.upsert({where:{userId},create:{userId,assistantFocus:focus.data},update:{assistantFocus:focus.data}})
  return res.json({focus:focus.data})
}
