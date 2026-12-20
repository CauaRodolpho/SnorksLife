import { parseLocalActions, type LocalCall } from '../intelligence/tools/local-actions.js'
import { prisma } from '../config/prisma.js'
import { taskInputSchema } from '../validators/task.validators.js'
import { transactionInputSchema } from '../validators/finance.validators.js'
import { calendarEventInputSchema } from '../validators/calendar.validators.js'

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

function parseCall(call:LocalCall):StoredAction|null{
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

export async function detectActionProposal(userId:string,question:string,conversationId='default'){
  try{
    const calls=parseLocalActions(question).slice(0,5)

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
      data:{userId,conversationId,actionType,payloadJson:JSON.stringify({version:2,actions}),expiresAt},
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

