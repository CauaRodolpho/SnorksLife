import { recordActivity } from '../rules/service.js'
import { prisma } from '../../config/prisma.js'
import { readingRuleSchema, ruleProgress, type ReadingRuleInput } from './intent.js'

export async function prepareReadingRule(userId:string,conversationId:string,input:ReadingRuleInput){
  const rule=readingRuleSchema.parse(input)
  const expiresAt=new Date(Date.now()+900_000)
  const proposal=await prisma.assistantActionProposal.create({data:{userId,conversationId,actionType:'create_reading_rule',payloadJson:JSON.stringify(rule),expiresAt}})
  const fields=[{label:'Quando',value:`A cada ${rule.pages} páginas registradas`},{label:'Então',value:`Criar tarefa: ${rule.taskTitle}`},{label:'Contagem',value:'A partir da confirmação, com registro manual na Biblioteca'}]
  const item={actionType:'create_reading_rule' as const,title:'Leitura → tarefa',description:'A ação será criada somente quando o total registrado alcançar o gatilho.',fields}
  return {id:proposal.id,...item,items:[item],expiresAt:expiresAt.toISOString()}
}
export async function executeReadingRule(userId:string,id:string){
  return prisma.$transaction(async tx=>{
    const proposal=await tx.assistantActionProposal.findFirst({where:{id,userId,actionType:'create_reading_rule'}})
    if(!proposal)throw Error('PROPOSAL_NOT_FOUND')
    if(proposal.status!=='pending')throw Error('PROPOSAL_NOT_PENDING')
    if(proposal.expiresAt<=new Date())throw Error('PROPOSAL_EXPIRED')
    const input=readingRuleSchema.parse(JSON.parse(proposal.payloadJson))
    // Serialize writes per user to enforce rule caps and avoid racing page logs.
    await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${userId}))`
    if(await tx.readingRule.count({where:{userId}})>=20)throw Error('READING_RULE_LIMIT')
    const claim=await tx.assistantActionProposal.updateMany({where:{id,userId,status:'pending',expiresAt:{gt:new Date()}},data:{status:'executed',executedAt:new Date()}})
    if(claim.count!==1)throw Error('PROPOSAL_NOT_PENDING')
    const rule=await tx.readingRule.create({data:{userId,...input}})
    return {path:'/automations',label:'Automação de leitura criada',id:rule.id}
  })
}

export async function logPages(userId:string,requestId:string,pages:number){
  return prisma.$transaction(async tx=>{
    await tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${userId}))`
    const old=await tx.readingPageLog.findUnique({where:{userId_requestId:{userId,requestId}}})
    if(old){if(old.pages!==pages)throw Error('READING_LOG_CONFLICT');return {pages:old.pages,tasksCreated:old.tasksCreated,duplicate:true}}
    await recordActivity(tx,userId,'pages:'+requestId,{pages})
    const rules=await tx.readingRule.findMany({where:{userId,isEnabled:true},take:20})
    let tasksCreated=0
    for(const rule of rules){
      const result=ruleProgress(rule.remainder,pages,rule.pages)
      await tx.readingRule.update({where:{id:rule.id,userId},data:{remainder:result.remainder}})
      if(result.cycles){
        await tx.task.create({data:{userId,title:rule.taskTitle,description:`Automação de leitura: ${result.cycles} ciclo(s) de ${rule.pages} páginas. ${result.cycles>1?'Repita se for adequado à sua rotina; cada ciclo foi agrupado nesta tarefa.':''}`}})
        tasksCreated++
      }
    }
    await tx.readingPageLog.create({data:{userId,requestId,pages,tasksCreated}})
    return {pages,tasksCreated,duplicate:false}
  })
}
