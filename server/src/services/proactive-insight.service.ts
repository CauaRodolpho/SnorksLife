import { prisma } from '../config/prisma.js'
import { buildInsights, type Insight } from './insight.service.js'

const IMPORTANT=new Set(['finance-expense-up','workouts-down','habits-down','tasks-overdue','goals-stalled'])

function stateKey(insight:Insight){
  // Metric/comparison are part of the state: unchanged findings won't create duplicate notifications.
  return Buffer.from(`${insight.id}|${insight.metric}|${insight.comparison??''}`).toString('base64url').slice(0,80)
}

export async function syncProactiveInsights(userId:string){
  const insights=await buildInsights(userId)
  const warnings=insights.filter(i=>i.severity==='warning'&&IMPORTANT.has(i.id))

  for(const insight of warnings){
    const fingerprint=`proactive-insight:${insight.id}:${stateKey(insight)}`
    await prisma.notification.upsert({
      where:{userId_fingerprint:{userId,fingerprint}},
      update:{title:insight.title,message:insight.message,actionPath:insight.path},
      create:{
        userId,fingerprint,type:'proactive_insight',level:'warning',
        title:insight.title,message:insight.message,actionPath:insight.path,
        sourceType:'insight',sourceId:insight.id,
      },
    }).catch(error=>console.error('[proactive-insight] notification failed',{type:error instanceof Error?error.name:'UnknownError'}))
  }
  return warnings.length
}
