import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../config/prisma.js'
import { advance, definition, describeRule, money, type Counts, type Definition } from './engine.js'

type Tx=Prisma.TransactionClient
export const lockRules=(tx:Tx,userId:string)=>tx.$queryRaw`SELECT 1 AS locked FROM pg_advisory_xact_lock(hashtext(${userId}))`
export async function prepareActivityRule(userId:string,conversationId:string,input:Definition){
  const spec=definition.parse(input)
  const {when,then}=describeRule(spec)
  const expiresAt=new Date(Date.now()+900000)
  const proposal=await prisma.assistantActionProposal.create({data:{userId,conversationId,actionType:'create_activity_rule',payloadJson:JSON.stringify(spec),expiresAt}})
  const fields=[{label:'A cada ciclo',value:when},{label:'Resultado',value:then},{label:'Contagem',value:'Novos registros após ativação. Sobras passam ao ciclo seguinte.'}]
  const item={actionType:'create_activity_rule',title:'Regra de atividade',description:'Acompanhe em Automações. Nenhuma transferência bancária será realizada.',fields}
  return {id:proposal.id,...item,items:[item],expiresAt:expiresAt.toISOString()}
}
export async function executeActivityRule(userId:string,id:string){
  return prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    const proposal=await tx.assistantActionProposal.findFirst({where:{id,userId,actionType:'create_activity_rule'}})
    if(!proposal)throw Error('PROPOSAL_NOT_FOUND')
    if(proposal.status!=='pending')throw Error('PROPOSAL_NOT_PENDING')
    if(proposal.expiresAt<=new Date())throw Error('PROPOSAL_EXPIRED')
    const spec=definition.parse(JSON.parse(proposal.payloadJson))
    if(await tx.activityRule.count({where:{userId}})>=20)throw Error('ACTIVITY_LIMIT')
    const claim=await tx.assistantActionProposal.updateMany({where:{id,userId,status:'pending',expiresAt:{gt:new Date()}},data:{status:'executed',executedAt:new Date()}})
    if(!claim.count)throw Error('PROPOSAL_NOT_PENDING')
    const rule=await tx.activityRule.create({data:{userId,definition:JSON.stringify(spec)}})
    return {path:'/automations',label:'Regra de atividade ativada',id:rule.id}
  })
}

// Called only within the transaction that creates a workout/page log or closes an active session.
export async function recordActivity(tx:Tx,userId:string,eventId:string,counts:Counts,salaryCents=0){
  if(!Object.values(counts).some(n=>n>0))return
  await lockRules(tx,userId)
  const rules=await tx.activityRule.findMany({where:{userId,enabled:true},take:20})
  for(const rule of rules){
    const spec=definition.parse(JSON.parse(rule.definition))
    if(!spec.conditions.some(c=>counts[c.metric]))continue
    const {cycles,progress}=advance(spec,JSON.parse(rule.progress),counts)
    await tx.activityRule.update({where:{id:rule.id},data:{progress:JSON.stringify(progress)}})
    if(!cycles)continue
    const {when,then}=describeRule(spec)
    const cents=spec.reward.kind==='save'?cycles*spec.reward.cents:spec.reward.kind==='percent'?Math.round(salaryCents*spec.reward.percent/100):0
    if(spec.reward.kind==='percent'&&!cents)continue
    const entry=await tx.activityReward.create({data:{userId,eventId,ruleId:rule.id,description:when+' → '+then,cycles,cents:BigInt(cents),status:cents?'pending':spec.reward.kind}})
    if(spec.reward.kind==='goal'){
      await tx.goal.create({data:{userId,title:spec.reward.title}})
    }else if(spec.reward.kind==='recommend'){
      const shelf=await tx.libraryBook.findMany({where:{userId},select:{gutenbergId:true}})
      const {suggestUnread}=await import('../../services/library-reader.service.js')
      const suggestion=suggestUnread(shelf.map(b=>b.gutenbergId))
      const message=suggestion?suggestion.title+' — '+suggestion.author:'Explore mais títulos no catálogo da Biblioteca.'
      await tx.activityReward.update({where:{id:entry.id},data:{description:when+' → '+message}})
      await tx.notification.create({data:{userId,type:'automation',fingerprint:'reward:'+entry.id,title:'Próxima leitura',message,actionPath:'/library'}})
    }else if(spec.reward.kind==='task'){
      await tx.task.create({data:{userId,title:spec.reward.title,description:cycles+' ciclo(s) de '+when+'. Ciclos agrupados nesta tarefa.'}})
    }else{
      await tx.notification.create({data:{userId,type:'automation',fingerprint:'reward:'+entry.id,title:'Cofrinho • confirmação pendente',message:cycles+' ciclo(s) de '+when+'. Guardou '+money(cents)+'? Confirme em Automações.',actionPath:'/automations'}})
    }
  }
}
