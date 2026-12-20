import { parseLocalAutomation } from '../intelligence/tools/local-actions.js'
import { prisma } from '../config/prisma.js'
import { automationInputSchema, normalizeAutomationPayload } from '../validators/automation.validators.js'

export interface AutomationProposal {
  id:string
  title:string
  description:string
  fields:{label:string;value:string}[]
  expiresAt:string
}

export async function detectAutomationProposal(userId:string,question:string,conversationId='default'){
  try{
    const args=parseLocalAutomation(question)
    if(!args)return null
    const parsed=automationInputSchema.safeParse({...args,isEnabled:true})
    if(!parsed.success)return null
    const payload=normalizeAutomationPayload(parsed.data.actionType,parsed.data.payload)
    const expiresAt=new Date(Date.now()+15*60*1000)
    const proposal=await prisma.assistantActionProposal.create({
      data:{
        userId,conversationId,actionType:'create_automation',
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

