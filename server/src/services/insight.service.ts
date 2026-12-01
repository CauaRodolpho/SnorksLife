import { prisma } from '../config/prisma.js'
import { percentChange } from '../utils/insight-math.js'

const DAY=24*60*60*1000
const money=(c:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(c/100)

export type InsightSeverity='info'|'warning'|'positive'
export interface Insight {
  id:string
  category:'finance'|'workouts'|'habits'|'tasks'|'goals'
  severity:InsightSeverity
  title:string
  message:string
  metric:string
  comparison?:string
  path:string
}

export async function buildInsights(userId:string):Promise<Insight[]>{
  const now=new Date()
  const currentStart=new Date(now.getTime()-7*DAY)
  const previousStart=new Date(now.getTime()-14*DAY)
  const olderStart=new Date(now.getTime()-21*DAY)

  const [tx,workouts,habits,tasks,goals]=await Promise.all([
    prisma.financialTransaction.findMany({where:{userId,occurredAt:{gte:previousStart,lte:now}}}),
    prisma.workout.findMany({where:{userId,performedAt:{gte:olderStart,lte:now}}}),
    prisma.habit.findMany({where:{userId,isActive:true},include:{completions:{where:{completedAt:{gte:previousStart,lte:now}}}}}),
    prisma.task.findMany({where:{userId}}),
    prisma.goal.findMany({where:{userId,status:'active'}}),
  ])

  const insights:Insight[]=[]

  const curExpenses=tx.filter(x=>x.type==='expense'&&x.occurredAt>=currentStart).reduce((s,x)=>s+x.amountCents,0)
  const prevExpenses=tx.filter(x=>x.type==='expense'&&x.occurredAt>=previousStart&&x.occurredAt<currentStart).reduce((s,x)=>s+x.amountCents,0)
  if(curExpenses>0 && prevExpenses>0){
    const change=percentChange(curExpenses,prevExpenses)!
    if(change>=20) insights.push({id:'finance-expense-up',category:'finance',severity:'warning',title:'Gastos aumentaram',message:`Suas despesas dos últimos 7 dias subiram ${change}% em relação aos 7 dias anteriores.`,metric:money(curExpenses),comparison:`Antes: ${money(prevExpenses)}`,path:'/finance'})
    else if(change<=-20) insights.push({id:'finance-expense-down',category:'finance',severity:'positive',title:'Gastos diminuíram',message:`Suas despesas caíram ${Math.abs(change)}% em relação à semana anterior.`,metric:money(curExpenses),comparison:`Antes: ${money(prevExpenses)}`,path:'/finance'})
  }

  const curWorkouts=workouts.filter(x=>x.performedAt>=currentStart).length
  const prevWorkouts=workouts.filter(x=>x.performedAt>=previousStart&&x.performedAt<currentStart).length
  const olderWorkouts=workouts.filter(x=>x.performedAt>=olderStart&&x.performedAt<previousStart).length
  if(olderWorkouts>=2 && curWorkouts<prevWorkouts && prevWorkouts<olderWorkouts){
    insights.push({id:'workouts-down',category:'workouts',severity:'warning',title:'Treinos caindo há duas semanas',message:`Sua frequência caiu por dois períodos seguidos: ${olderWorkouts} → ${prevWorkouts} → ${curWorkouts} treino(s).`,metric:`${curWorkouts} treino(s)`,comparison:`3 semanas: ${olderWorkouts} → ${prevWorkouts} → ${curWorkouts}`,path:'/workouts'})
  } else if(prevWorkouts>=2 && curWorkouts<prevWorkouts){
    insights.push({id:'workouts-down',category:'workouts',severity:'warning',title:'Frequência de treino caiu',message:`Você registrou ${curWorkouts} treino(s) nos últimos 7 dias contra ${prevWorkouts} na semana anterior.`,metric:`${curWorkouts} treino(s)`,comparison:`Antes: ${prevWorkouts}`,path:'/workouts'})
  } else if(curWorkouts>=3 && curWorkouts>prevWorkouts){
    insights.push({id:'workouts-up',category:'workouts',severity:'positive',title:'Treinos em alta',message:`Sua frequência subiu de ${prevWorkouts} para ${curWorkouts} treino(s) nesta semana.`,metric:`${curWorkouts} treino(s)`,comparison:`Antes: ${prevWorkouts}`,path:'/workouts'})
  }

  const curHabit=habits.reduce((s,h)=>s+h.completions.filter(c=>c.completedAt>=currentStart).length,0)
  const prevHabit=habits.reduce((s,h)=>s+h.completions.filter(c=>c.completedAt>=previousStart&&c.completedAt<currentStart).length,0)
  if(habits.length>0 && prevHabit>=3){
    const change=percentChange(curHabit,prevHabit)!
    if(change<=-25) insights.push({id:'habits-down',category:'habits',severity:'warning',title:'Consistência de hábitos caiu',message:`As conclusões de hábitos caíram ${Math.abs(change)}% em relação à semana anterior.`,metric:`${curHabit} conclusões`,comparison:`Antes: ${prevHabit}`,path:'/habits'})
    else if(change>=25) insights.push({id:'habits-up',category:'habits',severity:'positive',title:'Consistência melhorando',message:`Você teve ${change}% mais conclusões de hábitos nesta semana.`,metric:`${curHabit} conclusões`,comparison:`Antes: ${prevHabit}`,path:'/habits'})
  }

  const overdue=tasks.filter(t=>t.status!=='completed'&&t.dueAt&&t.dueAt<now).length
  const open=tasks.filter(t=>t.status!=='completed').length
  if(overdue>=3) insights.push({id:'tasks-overdue',category:'tasks',severity:'warning',title:'Tarefas atrasadas acumulando',message:`Você possui ${overdue} tarefas atrasadas entre ${open} tarefas abertas.`,metric:`${overdue} atrasadas`,comparison:`${open} abertas`,path:'/tasks'})
  else if(open===0 && tasks.length>=3) insights.push({id:'tasks-clear',category:'tasks',severity:'positive',title:'Caixa de tarefas em dia',message:'Você não possui tarefas abertas neste momento.',metric:'0 abertas',path:'/tasks'})

  if(goals.length>=1){
    const avg=Math.round(goals.reduce((s,g)=>s+g.progress,0)/goals.length)
    const stalled=goals.filter(g=>g.progress<25 && g.createdAt<new Date(now.getTime()-30*DAY)).length
    if(stalled>0) insights.push({id:'goals-stalled',category:'goals',severity:'warning',title:'Metas com pouco avanço',message:`${stalled} meta(s) ativa(s) estão abaixo de 25% após mais de 30 dias.`,metric:`${stalled} meta(s)`,comparison:`Progresso médio: ${avg}%`,path:'/goals'})
  }

  return insights.slice(0,8)
}
