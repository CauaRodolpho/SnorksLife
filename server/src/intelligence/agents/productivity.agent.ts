import { prisma } from '../../config/prisma.js'
import { projectSafeQuery,normalizeQuestion } from '../context/safe-query.js'
import { queryPeriod } from '../context/period.js'
import type { AssistantAnswer } from '../../services/assistant.service.js'
import type { ToolResult } from '../../services/assistant-tools.service.js'
export function focusMinutes(sessions:readonly {startedAt:Date;endedAt:Date|null}[],start:Date,end:Date){
  // Count completed intervals clipped to the requested window. Merge overlaps.
  const intervals=sessions.filter(s=>s.endedAt).map(s=>[Math.max(+s.startedAt,+start),Math.min(+s.endedAt!,+end)] as const).filter(([a,b])=>b>a).sort((a,b)=>a[0]-b[0])
  let total=0,lastEnd=+start
  for(const [a,b] of intervals){total+=Math.max(0,b-Math.max(a,lastEnd));lastEnd=Math.max(lastEnd,b)}
  return Math.floor(total/60000)
}
export async function productivitySummary(userId:string,question:string):Promise<ToolResult>{
  const period=queryPeriod(question)
  const [sessions,open,completed,overdue]=await Promise.all([
    prisma.focusSession.findMany({where:{userId,startedAt:{lt:period.end},endedAt:{gt:period.start}},select:{startedAt:true,endedAt:true}}),
    prisma.task.count({where:{userId,status:{not:'completed'}}}),
    prisma.task.count({where:{userId,completedAt:{gte:period.start,lt:period.end}}}),
    prisma.task.count({where:{userId,status:{not:'completed'},dueAt:{lt:new Date()}}}),
  ])
  const minutes=focusMinutes(sessions,period.start,period.end)
  return {tool:'get_productivity_summary',title:'Produtividade',summary:`No período (${period.label}): ${minutes} minutos de foco concluído e ${completed} tarefa(s) concluídas. Hoje há ${open} tarefa(s) abertas, ${overdue} atrasadas. Sessões em andamento não entram no total.`,evidence:[{label:'Foco registrado',value:`${minutes} min`,path:'/productivity'},{label:'Tarefas concluídas',value:String(completed),path:'/tasks'},{label:'Tarefas atrasadas',value:String(overdue),path:'/tasks'}]}
}
export async function productivityAgent(userId:string,question:string):Promise<AssistantAnswer|null>{
  const d=projectSafeQuery(question).domains,q=normalizeQuestion(question)
  if(!d.includes('productivity')||d.some(domain=>domain!=='productivity'&&domain!=='task')||/\b(compare|comparar|comparacao|ano passado|anteontem)\b/.test(q))return null
  const summary=await productivitySummary(userId,question)
  return {intent:'productivity.summary',answer:summary.summary,evidence:summary.evidence,suggestions:['O que tenho para hoje?','Quais tarefas estão atrasadas?']}
}
