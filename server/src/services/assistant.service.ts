import type { AssistantChart } from '../intelligence/presentation/response.js'
import { prisma } from '../config/prisma.js'

const money = (cents:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100)
const normalize = (value:string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const startOfDay = (d=new Date()) => new Date(d.getFullYear(),d.getMonth(),d.getDate())
const endOfDay = (d=new Date()) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)
const startOfMonth = (d=new Date()) => new Date(d.getFullYear(),d.getMonth(),1)
const addDays = (d:Date,n:number) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)

export interface AssistantEvidence {
  label:string
  value:string
  path?:string
}

export interface AssistantAnswer {
  answer:string
  intent:string
  evidence:AssistantEvidence[]
  suggestions:string[]
  chart?:AssistantChart
}

function includesAny(q:string, terms:string[]) { return terms.some(t=>q.includes(t)) }

export async function answerAssistant(userId:string, question:string):Promise<AssistantAnswer> {
  const q=normalize(question)
  const now=new Date()
  const todayStart=startOfDay(now)
  const tomorrow=endOfDay(now)
  const monthStart=startOfMonth(now)

  if (includesAny(q,['quanto gastei','gastei este mes','despesas do mes','gastos do mes','minhas despesas'])) {
    const rows=await prisma.financialTransaction.findMany({where:{userId,type:'expense',occurredAt:{gte:monthStart,lte:now}},orderBy:{occurredAt:'desc'}})
    const total=rows.reduce((sum,x)=>sum+x.amountCents,0)
    return {
      intent:'finance.month.expenses',
      answer: rows.length ? `Você registrou ${money(total)} em despesas neste mês, distribuídas em ${rows.length} movimentação(ões).` : 'Você ainda não registrou despesas neste mês.',
      evidence:[
        {label:'Despesas no mês',value:money(total),path:'/finance'},
        {label:'Movimentações',value:String(rows.length),path:'/finance'},
      ],
      suggestions:['Quanto recebi este mês?','Qual é meu saldo?','Quais são minhas tarefas de hoje?'],
    }
  }

  if (includesAny(q,['quanto recebi','receitas do mes','entradas do mes','ganhei este mes'])) {
    const rows=await prisma.financialTransaction.findMany({where:{userId,type:'income',occurredAt:{gte:monthStart,lte:now}}})
    const total=rows.reduce((sum,x)=>sum+x.amountCents,0)
    return {
      intent:'finance.month.income',
      answer: rows.length ? `Você registrou ${money(total)} em receitas neste mês, em ${rows.length} movimentação(ões).` : 'Você ainda não registrou receitas neste mês.',
      evidence:[{label:'Receitas no mês',value:money(total),path:'/finance'},{label:'Movimentações',value:String(rows.length),path:'/finance'}],
      suggestions:['Quanto gastei este mês?','Qual é meu saldo?'],
    }
  }

  if (includesAny(q,['saldo','quanto tenho','meu dinheiro'])) {
    const rows=await prisma.financialTransaction.findMany({where:{userId}})
    const income=rows.filter(x=>x.type==='income').reduce((s,x)=>s+x.amountCents,0)
    const expense=rows.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amountCents,0)
    const balance=income-expense
    return {
      intent:'finance.balance',
      answer:`Com base nas movimentações cadastradas, seu saldo calculado é ${money(balance)}.`,
      evidence:[{label:'Receitas acumuladas',value:money(income),path:'/finance'},{label:'Despesas acumuladas',value:money(expense),path:'/finance'},{label:'Saldo calculado',value:money(balance),path:'/finance'}],
      suggestions:['Quanto gastei este mês?','Quanto recebi este mês?'],
    }
  }

  if (includesAny(q,['quantas vezes treinei','quantos treinos','treinei este mes','treinos este mes'])) {
    const workouts=await prisma.workout.findMany({where:{userId,performedAt:{gte:monthStart,lte:now}},include:{exercises:true}})
    const minutes=workouts.reduce((s,x)=>s+(x.durationMinutes??0),0)
    const exercises=workouts.reduce((s,x)=>s+x.exercises.length,0)
    return {
      intent:'workouts.month',
      answer:workouts.length ? `Você registrou ${workouts.length} treino(s) neste mês, somando ${minutes} minuto(s).` : 'Você ainda não registrou treinos neste mês.',
      evidence:[{label:'Treinos no mês',value:String(workouts.length),path:'/workouts'},{label:'Minutos',value:String(minutes),path:'/workouts'},{label:'Exercícios',value:String(exercises),path:'/workouts'}],
      suggestions:['Qual foi meu último treino?','Quais hábitos estão pendentes?'],
    }
  }

  if (includesAny(q,['ultimo treino','meu ultimo treino'])) {
    const workout=await prisma.workout.findFirst({where:{userId},orderBy:{performedAt:'desc'},include:{exercises:true}})
    if(!workout) return {intent:'workouts.last',answer:'Você ainda não registrou nenhum treino.',evidence:[],suggestions:['Quantas vezes treinei este mês?']}
    return {
      intent:'workouts.last',
      answer:`Seu último treino registrado foi “${workout.name}” em ${workout.performedAt.toLocaleDateString('pt-BR')}${workout.durationMinutes?`, com ${workout.durationMinutes} minuto(s)`:''}.`,
      evidence:[{label:'Treino',value:workout.name,path:'/workouts'},{label:'Exercícios',value:String(workout.exercises.length),path:'/workouts'}],
      suggestions:['Quantas vezes treinei este mês?'],
    }
  }

  if (includesAny(q,['habitos pendentes','quais habitos','habitos de hoje','falhando nos habitos'])) {
    const habits=await prisma.habit.findMany({where:{userId,isActive:true},include:{completions:{where:{completedAt:{gte:todayStart,lt:tomorrow}}}}})
    const pending=habits.filter(h=>h.completions.length===0)
    return {
      intent:'habits.today',
      answer:pending.length ? `Você tem ${pending.length} hábito(s) ativo(s) ainda não concluído(s) hoje: ${pending.slice(0,5).map(h=>`“${h.name}”`).join(', ')}.` : habits.length ? 'Todos os hábitos ativos registrados para hoje já foram concluídos.' : 'Você ainda não possui hábitos ativos.',
      evidence:[{label:'Hábitos ativos',value:String(habits.length),path:'/habits'},{label:'Pendentes hoje',value:String(pending.length),path:'/habits'}],
      suggestions:['O que tenho para hoje?','Quais tarefas estão atrasadas?'],
    }
  }

  if (includesAny(q,['tarefas de hoje','o que tenho para hoje','o que fazer hoje','meu dia hoje'])) {
    const [tasks,events,habits]=await Promise.all([
      prisma.task.findMany({where:{userId,status:{not:'completed'},dueAt:{gte:todayStart,lt:tomorrow}},orderBy:{dueAt:'asc'}}),
      prisma.calendarEvent.findMany({where:{userId,startsAt:{gte:todayStart,lt:tomorrow}},orderBy:{startsAt:'asc'}}),
      prisma.habit.findMany({where:{userId,isActive:true},include:{completions:{where:{completedAt:{gte:todayStart,lt:tomorrow}}}}}),
    ])
    const pendingHabits=habits.filter(h=>h.completions.length===0)
    const pieces=[]
    if(tasks.length) pieces.push(`${tasks.length} tarefa(s) com prazo hoje`)
    if(events.length) pieces.push(`${events.length} evento(s)`)
    if(pendingHabits.length) pieces.push(`${pendingHabits.length} hábito(s) pendente(s)`)
    return {
      intent:'today.overview',
      answer:pieces.length ? `Para hoje, encontrei ${pieces.join(', ')}.` : 'Não encontrei tarefas com prazo hoje, eventos nem hábitos pendentes nos seus dados.',
      evidence:[{label:'Tarefas hoje',value:String(tasks.length),path:'/tasks'},{label:'Eventos hoje',value:String(events.length),path:'/calendar'},{label:'Hábitos pendentes',value:String(pendingHabits.length),path:'/habits'}],
      suggestions:['Quais tarefas estão atrasadas?','Quais hábitos estão pendentes?','Qual é meu saldo?'],
    }
  }

  if (includesAny(q,['tarefas atrasadas','o que esta atrasado','atrasadas'])) {
    const tasks=await prisma.task.findMany({where:{userId,status:{not:'completed'},dueAt:{lt:now}},orderBy:{dueAt:'asc'}})
    return {
      intent:'tasks.overdue',
      answer:tasks.length ? `Você possui ${tasks.length} tarefa(s) atrasada(s): ${tasks.slice(0,5).map(t=>`“${t.title}”`).join(', ')}.` : 'Você não possui tarefas atrasadas.',
      evidence:[{label:'Tarefas atrasadas',value:String(tasks.length),path:'/tasks'}],
      suggestions:['O que tenho para hoje?','Quais metas estão em andamento?'],
    }
  }

  if (includesAny(q,['metas em andamento','minhas metas','progresso das metas','objetivos'])) {
    const goals=await prisma.goal.findMany({where:{userId,status:'active'},orderBy:{createdAt:'desc'}})
    const avg=goals.length?Math.round(goals.reduce((s,g)=>s+g.progress,0)/goals.length):0
    return {
      intent:'goals.active',
      answer:goals.length ? `Você possui ${goals.length} meta(s) ativa(s), com progresso médio de ${avg}%. ${goals.slice(0,4).map(g=>`“${g.title}” (${g.progress}%)`).join(', ')}.` : 'Você não possui metas ativas.',
      evidence:[{label:'Metas ativas',value:String(goals.length),path:'/goals'},{label:'Progresso médio',value:`${avg}%`,path:'/goals'}],
      suggestions:['Quais tarefas estão atrasadas?','O que tenho para hoje?'],
    }
  }

  if (includesAny(q,['calorias hoje','comi hoje','nutricao hoje','proteina hoje','agua hoje'])) {
    const [meals,water]=await Promise.all([
      prisma.meal.findMany({where:{userId,consumedAt:{gte:todayStart,lt:tomorrow}},include:{items:true}}),
      prisma.waterIntake.aggregate({where:{userId,consumedAt:{gte:todayStart,lt:tomorrow}},_sum:{amountMl:true}}),
    ])
    const items=meals.flatMap(m=>m.items)
    const calories=items.reduce((s,i)=>s+i.calories,0)
    const protein=items.reduce((s,i)=>s+i.proteinGrams,0)
    return {
      intent:'nutrition.today',
      answer:meals.length ? `Hoje você registrou ${meals.length} refeição(ões), ${calories} kcal, ${protein.toFixed(1)} g de proteína e ${water._sum.amountMl??0} ml de água.` : `Hoje você ainda não registrou refeições. Água registrada: ${water._sum.amountMl??0} ml.`,
      evidence:[{label:'Refeições',value:String(meals.length),path:'/nutrition'},{label:'Calorias',value:String(calories),path:'/nutrition'},{label:'Proteína',value:`${protein.toFixed(1)} g`,path:'/nutrition'},{label:'Água',value:`${water._sum.amountMl??0} ml`,path:'/nutrition'}],
      suggestions:['O que tenho para hoje?','Quantas vezes treinei este mês?'],
    }
  }

  if (includesAny(q,['proximos compromissos','proximos eventos','agenda','compromissos'])) {
    const events=await prisma.calendarEvent.findMany({where:{userId,startsAt:{gte:now,lte:addDays(now,7)}},orderBy:{startsAt:'asc'},take:10})
    return {
      intent:'calendar.upcoming',
      answer:events.length ? `Você possui ${events.length} compromisso(s) nos próximos 7 dias. O próximo é “${events[0]!.title}” em ${events[0]!.startsAt.toLocaleString('pt-BR')}.` : 'Você não possui eventos cadastrados para os próximos 7 dias.',
      evidence:[{label:'Eventos próximos',value:String(events.length),path:'/calendar'}],
      suggestions:['O que tenho para hoje?','Quais tarefas estão atrasadas?'],
    }
  }

  return {
    intent:'unknown',
    answer:'Ainda não consigo responder essa pergunta com segurança usando as consultas disponíveis. Posso analisar finanças, treinos, nutrição, hábitos, tarefas, metas e calendário com os dados já cadastrados.',
    evidence:[],
    suggestions:['Quanto gastei este mês?','Qual é meu saldo?','Quantas vezes treinei este mês?','O que tenho para hoje?'],
  }
}

