import { prisma } from '../../config/prisma.js'
export type BriefingPeriod='day'|'week'|'month'
export type BriefingItem={id:string;title:string;description:string;path:string}
export function buildBriefing(stats:{overdue:number;events:number;completed:number;reading:number;workouts:number;expenses:number}):BriefingItem[]{
  const items:BriefingItem[]=[]
  if(stats.overdue>0)items.push({id:'overdue',title:'Tarefas que precisam de atenção',description:`${stats.overdue} tarefa(s) atrasadas. Revise as prioridades.`,path:'/tasks'})
  if(stats.events>0)items.push({id:'events',title:'Agenda',description:`${stats.events} compromisso(s) próximos no intervalo selecionado.`,path:'/calendar'})
  if(stats.reading>0)items.push({id:'reading',title:'Leituras em andamento',description:`${stats.reading} livro(s) com progresso registrado e ainda não concluído(s).`,path:'/library'})
  items.push({id:'completed',title:'Atividades concluídas',description:`${stats.completed} tarefa(s) concluídas e ${stats.workouts} treino(s) registrados no intervalo passado indicado.`,path:'/analytics'})
  items.push({id:'finance',title:'Despesas registradas',description:stats.expenses.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),path:'/finance'})
  return items
}
export async function getBriefing(userId:string,period:BriefingPeriod){
  const days=period==='day'?1:period==='week'?7:30
  const now=new Date(),start=new Date(now.getTime()-days*86400000),end=new Date(now.getTime()+days*86400000)
  const [overdue,events,completed,reading,workouts,expenses]=await Promise.all([
    prisma.task.count({where:{userId,status:{not:'completed'},dueAt:{lt:now}}}),
    prisma.calendarEvent.count({where:{userId,startsAt:{gte:now,lt:end}}}),
    prisma.task.count({where:{userId,completedAt:{gte:start,lte:now}}}),
    prisma.libraryBook.count({where:{userId,progress:{gt:0,lt:100}}}),
    prisma.workout.count({where:{userId,performedAt:{gte:start,lte:now}}}),
    prisma.financialTransaction.aggregate({where:{userId,type:'expense',occurredAt:{gte:start,lte:now}},_sum:{amountCents:true}}),
  ])
  return {period,days,generatedAt:now.toISOString(),items:buildBriefing({overdue,events,completed,reading,workouts,expenses:(expenses._sum.amountCents??0)/100})}
}
