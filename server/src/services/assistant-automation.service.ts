import { GoogleGenAI } from '@google/genai'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { automationInputSchema, normalizeAutomationPayload } from '../validators/automation.validators.js'

let client:GoogleGenAI|null=null
function getClient(){
  if(!env.GEMINI_API_KEY)return null
  client??=new GoogleGenAI({apiKey:env.GEMINI_API_KEY,httpOptions:{timeout:10_000}})
  return client
}

const dayMap:Record<string,number>={
  domingo:0,segunda:1,'segunda-feira':1,terca:2,'terça':2,'terça-feira':2,quarta:3,'quarta-feira':3,
  quinta:4,'quinta-feira':4,sexta:5,'sexta-feira':5,sabado:6,'sábado':6,
}

export interface AutomationProposal {
  id:string
  title:string
  description:string
  fields:{label:string;value:string}[]
  expiresAt:string
}

export async function detectAutomationProposal(userId:string,question:string){
  const ai=getClient()
  if(!ai)return null
  try{
    const interaction=await ai.interactions.create({
      model:env.GEMINI_MODEL,
      input:[
        'Você detecta pedidos para CRIAR AUTOMAÇÕES recorrentes no LifeTracker.',
        'Só chame a função se o usuário usar recorrência: todo dia, toda semana, segunda/quarta/sexta, diariamente, semanalmente etc.',
        'Não crie automação para ações pontuais.',
        'Tipos permitidos: create_task, weekly_summary, habit_reminder, custom_reminder.',
        'Dias da semana são números: domingo=0 ... sábado=6.',
        'Se o usuário disser "segunda, quarta e sexta", use frequency=weekly e daysOfWeek=[1,3,5].',
        'Se disser "todo dia", use frequency=daily e daysOfWeek=[].',
        'Use o fuso America/Sao_Paulo se não houver outro.',
        `Pergunta: ${question}`,
      ].join('\n'),
      tools:[{
        type:'function',
        name:'propose_automation',
        description:'Propõe uma automação recorrente.',
        parameters:{
          type:'object',
          properties:{
            name:{type:'string'},
            actionType:{type:'string',enum:['create_task','weekly_summary','habit_reminder','custom_reminder']},
            frequency:{type:'string',enum:['daily','weekly']},
            daysOfWeek:{type:'array',items:{type:'number'}},
            hour:{type:'number'},
            minute:{type:'number'},
            timezone:{type:'string'},
            payload:{type:'object'},
          },
          required:['name','actionType','frequency','daysOfWeek','hour','minute','timezone','payload'],
        },
      }],
    })
    const call=(interaction.steps??[]).find((step:any)=>step?.type==='function_call' && step.name==='propose_automation')
    if(!call || call.type!=='function_call')return null
    const args=(call.arguments??{}) as Record<string,unknown>
    const parsed=automationInputSchema.safeParse({...args,isEnabled:true})
    if(!parsed.success)return null
    const payload=normalizeAutomationPayload(parsed.data.actionType,parsed.data.payload)
    const expiresAt=new Date(Date.now()+15*60*1000)
    const proposal=await prisma.assistantActionProposal.create({
      data:{
        userId,actionType:'create_automation',
        payloadJson:JSON.stringify({version:1,automation:{...parsed.data,payload}}),
        expiresAt,
      },
    })
    const dayLabels=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']
    return {
      id:proposal.id,
      title:'Criar automação',
      description:parsed.data.name,
      fields:[
        {label:'Tipo',value:parsed.data.actionType},
        {label:'Frequência',value:parsed.data.frequency==='daily'?'Todos os dias':parsed.data.daysOfWeek.map(d=>dayLabels[d]).join(', ')},
        {label:'Horário',value:`${String(parsed.data.hour).padStart(2,'0')}:${String(parsed.data.minute).padStart(2,'0')}`},
        {label:'Fuso',value:parsed.data.timezone},
      ],
      expiresAt:expiresAt.toISOString(),
    } satisfies AutomationProposal
  }catch(error){
    console.error('[assistant-automation] proposal failed',{type:error instanceof Error?error.name:'UnknownError'})
    return null
  }
}

export async function executeAutomationProposal(userId:string,id:string){
  const proposal=await prisma.assistantActionProposal.findFirst({where:{id,userId}})
  if(!proposal)throw new Error('PROPOSAL_NOT_FOUND')
  if(proposal.status!=='pending')throw new Error('PROPOSAL_NOT_PENDING')
  if(proposal.expiresAt<new Date()){
    await prisma.assistantActionProposal.updateMany({where:{id,userId,status:'pending'},data:{status:'expired'}})
    throw new Error('PROPOSAL_EXPIRED')
  }
  if(proposal.actionType!=='create_automation')throw new Error('UNSUPPORTED_ACTION')
  const wrapper=JSON.parse(proposal.payloadJson)
  const parsed=automationInputSchema.parse(wrapper.automation)
  const payload=normalizeAutomationPayload(parsed.actionType,parsed.payload)
  const result=await prisma.$transaction(async tx=>{
    const claimed=await tx.assistantActionProposal.updateMany({
      where:{id,userId,status:'pending',expiresAt:{gt:new Date()}},
      data:{status:'executed',executedAt:new Date()},
    })
    if(claimed.count!==1)throw new Error('PROPOSAL_NOT_PENDING')
    const automation=await tx.automation.create({data:{
      userId,name:parsed.name,actionType:parsed.actionType,payloadJson:JSON.stringify(payload),
      frequency:parsed.frequency,daysOfWeek:JSON.stringify(parsed.daysOfWeek),hour:parsed.hour,minute:parsed.minute,
      timezone:parsed.timezone,isEnabled:true,
    }})
    return automation
  })
  return {path:'/automations',label:'Automação criada',id:result.id}
}
