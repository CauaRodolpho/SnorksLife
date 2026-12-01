import { GoogleGenAI } from '@google/genai'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { taskInputSchema } from '../validators/task.validators.js'
import { transactionInputSchema } from '../validators/finance.validators.js'
import { calendarEventInputSchema } from '../validators/calendar.validators.js'

let client:GoogleGenAI|null=null
function getClient(){
  if(!env.GEMINI_API_KEY)return null
  client??=new GoogleGenAI({apiKey:env.GEMINI_API_KEY,httpOptions:{timeout:10_000}})
  return client
}

export type AtomicActionType='create_task'|'create_financial_transaction'|'create_calendar_event'
export type ActionType=AtomicActionType|'composite'

export interface ActionPreviewItem {
  actionType:AtomicActionType
  title:string
  description:string
  fields:{label:string;value:string}[]
}

export interface ActionProposalView {
  id:string
  actionType:ActionType
  title:string
  description:string
  fields:{label:string;value:string}[]
  items:ActionPreviewItem[]
  expiresAt:string
}

type StoredAction={actionType:AtomicActionType;payload:any}

const actionTools=[
  {
    type:'function',
    name:'propose_create_task',
    description:'Propõe criar uma tarefa. Use apenas quando o usuário pedir explicitamente para criar/adicionar/agendar uma tarefa.',
    parameters:{
      type:'object',
      properties:{
        title:{type:'string'},
        description:{type:'string'},
        priority:{type:'string',enum:['low','medium','high']},
        dueAt:{type:'string',description:'ISO 8601 completo com timezone/offset. Omita se não houver prazo.'},
      },
      required:['title'],
    },
  },
  {
    type:'function',
    name:'propose_create_financial_transaction',
    description:'Propõe registrar uma receita ou despesa quando o usuário pedir explicitamente um lançamento financeiro.',
    parameters:{
      type:'object',
      properties:{
        type:{type:'string',enum:['income','expense']},
        amount:{type:'number'},
        description:{type:'string'},
        category:{type:'string'},
        occurredAt:{type:'string',description:'ISO 8601 completo. Use agora se a pessoa disser hoje/agora.'},
        notes:{type:'string'},
      },
      required:['type','amount','description','occurredAt'],
    },
  },
  {
    type:'function',
    name:'propose_create_calendar_event',
    description:'Propõe criar um evento/compromisso no calendário quando o usuário pedir explicitamente.',
    parameters:{
      type:'object',
      properties:{
        title:{type:'string'},
        description:{type:'string'},
        startsAt:{type:'string',description:'ISO 8601 completo com timezone/offset.'},
        endsAt:{type:'string',description:'ISO 8601 completo com timezone/offset, opcional.'},
      },
      required:['title','startsAt'],
    },
  },
] as const

function formatPreview(action:StoredAction):ActionPreviewItem{
  const {actionType:type,payload}=action
  if(type==='create_task')return {
    actionType:type,title:'Criar tarefa',description:`Criar “${payload.title}”.`,
    fields:[
      {label:'Título',value:payload.title},
      {label:'Prioridade',value:payload.priority??'medium'},
      ...(payload.dueAt?[{label:'Prazo',value:new Date(payload.dueAt).toLocaleString('pt-BR')}]:[]),
    ],
  }

  if(type==='create_financial_transaction')return {
    actionType:type,title:payload.type==='income'?'Registrar receita':'Registrar despesa',
    description:`${payload.description} — ${new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(payload.amount)}.`,
    fields:[
      {label:'Tipo',value:payload.type==='income'?'Receita':'Despesa'},
      {label:'Valor',value:new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(payload.amount)},
      {label:'Descrição',value:payload.description},
      ...(payload.category?[{label:'Categoria',value:payload.category}]:[]),
      {label:'Data',value:new Date(payload.occurredAt).toLocaleString('pt-BR')},
    ],
  }

  return {
    actionType:type,title:'Criar evento',description:`Adicionar “${payload.title}” ao calendário.`,
    fields:[
      {label:'Título',value:payload.title},
      {label:'Início',value:new Date(payload.startsAt).toLocaleString('pt-BR')},
      ...(payload.endsAt?[{label:'Fim',value:new Date(payload.endsAt).toLocaleString('pt-BR')}]:[]),
    ],
  }
}

function proposalView(id:string,actions:StoredAction[],expiresAt:Date):ActionProposalView{
  const items=actions.map(formatPreview)
  if(items.length===1){
    return {
      id,actionType:actions[0]!.actionType,title:items[0]!.title,description:items[0]!.description,
      fields:items[0]!.fields,items,expiresAt:expiresAt.toISOString(),
    }
  }
  return {
    id,actionType:'composite',
    title:`Executar ${items.length} ações`,
    description:'Todas as ações abaixo serão executadas juntas somente após sua confirmação.',
    fields:[],items,expiresAt:expiresAt.toISOString(),
  }
}

function parseCall(call:any):StoredAction|null{
  const args=(call.arguments??{}) as Record<string,unknown>
  if(call.name==='propose_create_task'){
    const payload=taskInputSchema.parse({
      title:args.title,description:args.description??null,priority:args.priority??'medium',
      status:'pending',dueAt:args.dueAt??null,
    })
    return {actionType:'create_task',payload}
  }
  if(call.name==='propose_create_financial_transaction'){
    const parsed=transactionInputSchema.parse(args)
    return {actionType:'create_financial_transaction',payload:{...parsed,occurredAt:parsed.occurredAt.toISOString()}}
  }
  if(call.name==='propose_create_calendar_event'){
    const payload=calendarEventInputSchema.parse({
      title:args.title,description:args.description??'',startsAt:args.startsAt,endsAt:args.endsAt??null,
    })
    return {actionType:'create_calendar_event',payload}
  }
  return null
}

export async function detectActionProposal(userId:string,question:string){
  const ai=getClient()
  if(!ai)return null

  try{
    const now=new Date()
    const interaction=await ai.interactions.create({
      model:env.GEMINI_MODEL,
      input:[
        'Você detecta pedidos de AÇÃO do LifeTracker.',
        'Só chame funções se o usuário estiver explicitamente pedindo para CRIAR/REGISTRAR/ADICIONAR algo.',
        'Você pode chamar VÁRIAS funções quando o pedido tiver várias ações.',
        'Exemplo: "crie uma tarefa para treinar amanhã e coloque no calendário" = uma tarefa + um evento.',
        'Perguntas de consulta NÃO são ações.',
        'Nunca escolha delete, update ou qualquer ação não disponível.',
        'Resolva hoje/amanhã usando a data atual fornecida.',
        'Mantenha títulos e valores fiéis ao pedido; não invente detalhes desnecessários.',
        `Agora no servidor: ${now.toISOString()}.`,
        `Pergunta: ${question}`,
      ].join('\n'),
      tools:[...actionTools],
    })

    const calls=(interaction.steps??[])
      .filter((step:any)=>step?.type==='function_call')
      .slice(0,5)

    if(calls.length===0)return null

    const actions:StoredAction[]=[]
    for(const call of calls){
      const parsed=parseCall(call)
      if(parsed)actions.push(parsed)
    }
    if(actions.length===0)return null

    const expiresAt=new Date(Date.now()+15*60*1000)
    const actionType:ActionType=actions.length===1?actions[0]!.actionType:'composite'
    const proposal=await prisma.assistantActionProposal.create({
      data:{userId,actionType,payloadJson:JSON.stringify({version:2,actions}),expiresAt},
    })
    return proposalView(proposal.id,actions,expiresAt)
  }catch(error){
    console.error('[assistant-actions] proposal failed',{type:error instanceof Error?error.name:'UnknownError'})
    return null
  }
}

function decodeActions(actionType:string,payloadJson:string):StoredAction[]{
  const parsed=JSON.parse(payloadJson)
  if(parsed?.version===2 && Array.isArray(parsed.actions))return parsed.actions as StoredAction[]
  // Compatibilidade com propostas da Fase 24 ainda pendentes.
  return [{actionType:actionType as AtomicActionType,payload:parsed}]
}

async function executeAtomic(tx:any,userId:string,action:StoredAction){
  const {actionType,payload}=action
  if(actionType==='create_task'){
    const data=taskInputSchema.parse(payload)
    await tx.task.create({data:{
      userId,title:data.title,description:data.description||null,priority:data.priority,status:'pending',
      dueAt:data.dueAt?new Date(data.dueAt):null,
    }})
    return {path:'/tasks',label:'Tarefa criada'}
  }

  if(actionType==='create_financial_transaction'){
    const data=transactionInputSchema.parse(payload)
    await tx.financialTransaction.create({data:{
      userId,type:data.type,amountCents:Math.round(data.amount*100),description:data.description,
      category:data.category||null,occurredAt:data.occurredAt,notes:data.notes||null,
    }})
    return {path:'/finance',label:data.type==='income'?'Receita registrada':'Despesa registrada'}
  }

  if(actionType==='create_calendar_event'){
    const data=calendarEventInputSchema.parse(payload)
    await tx.calendarEvent.create({data:{
      userId,title:data.title,description:data.description||null,startsAt:new Date(data.startsAt),
      endsAt:data.endsAt?new Date(data.endsAt):null,
    }})
    return {path:'/calendar',label:'Evento criado'}
  }

  throw new Error('UNSUPPORTED_ACTION')
}

export async function executeProposal(userId:string,id:string){
  const proposal=await prisma.assistantActionProposal.findFirst({where:{id,userId}})
  if(!proposal)throw new Error('PROPOSAL_NOT_FOUND')
  if(proposal.status!=='pending')throw new Error('PROPOSAL_NOT_PENDING')
  if(proposal.expiresAt<new Date()){
    await prisma.assistantActionProposal.updateMany({where:{id,userId,status:'pending'},data:{status:'expired'}})
    throw new Error('PROPOSAL_EXPIRED')
  }

  const actions=decodeActions(proposal.actionType,proposal.payloadJson)
  if(actions.length<1 || actions.length>5)throw new Error('UNSUPPORTED_ACTION')
  const results:{path:string;label:string}[]=[]

  await prisma.$transaction(async tx=>{
    const claimed=await tx.assistantActionProposal.updateMany({
      where:{id,userId,status:'pending',expiresAt:{gt:new Date()}},
      data:{status:'executed',executedAt:new Date()},
    })
    if(claimed.count!==1)throw new Error('PROPOSAL_NOT_PENDING')

    for(const action of actions){
      results.push(await executeAtomic(tx,userId,action))
    }

  })

  const uniquePaths=[...new Set(results.map(r=>r.path))]
  return {
    path:uniquePaths.length===1?uniquePaths[0]!:'/dashboard',
    label:results.length===1?results[0]!.label:`${results.length} ações executadas`,
    results,
  }
}

export async function cancelProposal(userId:string,id:string){
  const cancelled=await prisma.assistantActionProposal.updateMany({where:{id,userId,status:'pending'},data:{status:'cancelled',cancelledAt:new Date()}})
  return cancelled.count===1
}
