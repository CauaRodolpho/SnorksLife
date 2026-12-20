import { prisma } from '../../config/prisma.js'
import { normalizeQuestion,projectSafeQuery } from '../context/safe-query.js'
import { queryPeriod } from '../context/period.js'
import type { AssistantAnswer } from '../../services/assistant.service.js'
type SetData={completed:boolean;reps:number|null;weightKg:number|null}
export function summarizeSets(sets:readonly SetData[]){
  const done=sets.filter(s=>s.completed)
  return {completed:done.length,reps:done.reduce((sum,s)=>sum+(s.reps??0),0),volume:done.reduce((sum,s)=>sum+(s.reps??0)*(s.weightKg??0),0)}
}
export async function fitnessAgent(userId:string,question:string):Promise<AssistantAnswer|null>{
  const q=normalizeQuestion(question), domains=projectSafeQuery(question).domains
  if(domains.length!==1||domains[0]!=='workout'||!(/\b(fichas?|cargas?|series|repeticoes|volume|cardio|treino de hoje)\b/.test(q)))return null
  if(/\b(compare|comparar|comparacao|ano passado|anteontem)\b/.test(q))return null
  const period=queryPeriod(question)
  if(/\b(fichas?|treino de hoje)\b/.test(q)){
    const weekday=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'America/Sao_Paulo'}).format(new Date()))
    const plans=await prisma.workoutPlan.findMany({where:{userId,...(/\bhoje\b/.test(q)?{weekday}:{})},orderBy:{weekday:'asc'}})
    return {intent:'fitness.plans',answer:plans.length?plans.slice(0,5).map(p=>`• ${p.name}: ${p.exercises.length} exercício(s) planejados`).join('\n'):'Nenhuma ficha cadastrada para este filtro.',evidence:[{label:'Fichas',value:String(plans.length),path:'/fitness-plans'}],suggestions:['Quantas vezes treinei este mês?']}
  }
  if(/\bcardio\b/.test(q)){
    const day=(date:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)
    const rows=await prisma.cardioEntry.findMany({where:{userId,performedOn:{gte:day(period.start),lte:day(new Date(period.end.getTime()-1))}}})
    return {intent:'fitness.cardio',answer:`Cardio no período (${period.label}): ${rows.length} registro(s), ${rows.reduce((sum,x)=>sum+x.minutes,0)} minutos.`,evidence:[{label:'Registros',value:String(rows.length),path:'/workouts'}],suggestions:['Como estão minhas cargas este mês?']}
  }
  const workouts=await prisma.workout.findMany({where:{userId,performedAt:{gte:period.start,lt:period.end}},select:{exercises:{select:{sets:{select:{completed:true,reps:true,weightKg:true}}}}}})
  const sets=summarizeSets(workouts.flatMap(w=>w.exercises.flatMap(e=>e.sets)))
  return {intent:'fitness.volume',answer:`No período (${period.label}) você registrou ${workouts.length} treino(s), ${sets.completed} série(s) concluídas e ${sets.reps} repetições. Volume registrado (carga × repetições): ${sets.volume.toLocaleString('pt-BR',{maximumFractionDigits:1})} kg. Não inclui séries sem carga registrada.`,evidence:[{label:'Séries concluídas',value:String(sets.completed),path:'/workouts'},{label:'Repetições',value:String(sets.reps),path:'/workouts'}],suggestions:['Quais são minhas fichas de treino?']}
}
