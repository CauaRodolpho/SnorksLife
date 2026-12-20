import { productivitySummary } from '../intelligence/agents/productivity.agent.js'
import { librarySummary } from '../intelligence/agents/library.agent.js'
import { prisma } from '../config/prisma.js'

const money=(cents:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100)
const startOfDay=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate())
const addDays=(d:Date,n:number)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)

export type ToolName =
  | 'get_finance_summary'
  | 'get_workout_summary'
  | 'get_habit_summary'
  | 'get_task_summary'
  | 'get_goal_summary'
  | 'get_nutrition_summary'
  | 'get_calendar_summary'
  | 'get_library_summary'
  | 'get_productivity_summary'

export interface ToolResult {
  tool:ToolName
  title:string
  summary:string
  evidence:{label:string;value:string;path:string}[]
}

function range(days:number){
  const end=new Date()
  const start=addDays(startOfDay(end),-(Math.max(1,Math.min(days,90))-1))
  return {start,end}
}

export async function runAssistantTool(userId:string,name:ToolName,args:Record<string,unknown>={}):Promise<ToolResult>{
  if(name==='get_library_summary')return librarySummary(userId)
  if(name==='get_productivity_summary')return productivitySummary(userId,args.days===1?'hoje':args.days===30?'últimos 30 dias':'esta semana')
  const days=typeof args.days==='number'?Math.max(1,Math.min(Math.trunc(args.days),90)):7
  const {start,end}=range(days)

  if(name==='get_finance_summary'){
    const rows=await prisma.financialTransaction.findMany({where:{userId,occurredAt:{gte:start,lte:end}}})
    const income=rows.filter(x=>x.type==='income').reduce((s,x)=>s+x.amountCents,0)
    const expense=rows.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amountCents,0)
    const result=income-expense
    return {
      tool:name,title:'Financeiro',
      summary:`Nos últimos ${days} dias: ${money(income)} em receitas, ${money(expense)} em despesas e resultado de ${money(result)}.`,
      evidence:[
        {label:'Receitas',value:money(income),path:'/finance'},
        {label:'Despesas',value:money(expense),path:'/finance'},
        {label:'Resultado',value:money(result),path:'/finance'},
      ],
    }
  }

  if(name==='get_workout_summary'){
    const rows=await prisma.workout.findMany({where:{userId,performedAt:{gte:start,lte:end}},include:{exercises:true}})
    const minutes=rows.reduce((s,x)=>s+(x.durationMinutes??0),0)
    const exercises=rows.reduce((s,x)=>s+x.exercises.length,0)
    return {
      tool:name,title:'Treinos',
      summary:`Nos últimos ${days} dias você registrou ${rows.length} treino(s), ${minutes} minuto(s) e ${exercises} exercício(s).`,
      evidence:[
        {label:'Treinos',value:String(rows.length),path:'/workouts'},
        {label:'Minutos',value:String(minutes),path:'/workouts'},
        {label:'Exercícios',value:String(exercises),path:'/workouts'},
      ],
    }
  }

  if(name==='get_habit_summary'){
    const habits=await prisma.habit.findMany({where:{userId,isActive:true},include:{completions:{where:{completedAt:{gte:start,lte:end}}}}})
    const completions=habits.reduce((s,h)=>s+h.completions.length,0)
    const possible=Math.max(1,habits.length*days)
    const consistency=habits.length?Math.min(100,Math.round((completions/possible)*100)):0
    return {
      tool:name,title:'Hábitos',
      summary:`Nos últimos ${days} dias houve ${completions} conclusão(ões) em ${habits.length} hábito(s) ativo(s). Consistência simples estimada pelos registros: ${consistency}%.`,
      evidence:[
        {label:'Conclusões',value:String(completions),path:'/habits'},
        {label:'Hábitos ativos',value:String(habits.length),path:'/habits'},
        {label:'Consistência',value:`${consistency}%`,path:'/habits'},
      ],
    }
  }

  if(name==='get_task_summary'){
    const [created,completed,overdue,open]=await Promise.all([
      prisma.task.count({where:{userId,createdAt:{gte:start,lte:end}}}),
      prisma.task.count({where:{userId,completedAt:{gte:start,lte:end}}}),
      prisma.task.count({where:{userId,status:{not:'completed'},dueAt:{lt:new Date()}}}),
      prisma.task.count({where:{userId,status:{not:'completed'}}}),
    ])
    return {
      tool:name,title:'Tarefas',
      summary:`Nos últimos ${days} dias você criou ${created} tarefa(s) e concluiu ${completed}. Atualmente há ${open} aberta(s), sendo ${overdue} atrasada(s).`,
      evidence:[
        {label:'Concluídas',value:String(completed),path:'/tasks'},
        {label:'Abertas',value:String(open),path:'/tasks'},
        {label:'Atrasadas',value:String(overdue),path:'/tasks'},
      ],
    }
  }

  if(name==='get_goal_summary'){
    const goals=await prisma.goal.findMany({where:{userId,status:'active'}})
    const completed=await prisma.goal.count({where:{userId,completedAt:{gte:start,lte:end}}})
    const avg=goals.length?Math.round(goals.reduce((s,g)=>s+g.progress,0)/goals.length):0
    return {
      tool:name,title:'Metas',
      summary:`Você possui ${goals.length} meta(s) ativa(s), progresso médio de ${avg}% e concluiu ${completed} meta(s) nos últimos ${days} dias.`,
      evidence:[
        {label:'Ativas',value:String(goals.length),path:'/goals'},
        {label:'Progresso médio',value:`${avg}%`,path:'/goals'},
        {label:'Concluídas no período',value:String(completed),path:'/goals'},
      ],
    }
  }

  if(name==='get_nutrition_summary'){
    const [meals,water]=await Promise.all([
      prisma.meal.findMany({where:{userId,consumedAt:{gte:start,lte:end}},include:{items:true}}),
      prisma.waterIntake.aggregate({where:{userId,consumedAt:{gte:start,lte:end}},_sum:{amountMl:true}}),
    ])
    const items=meals.flatMap(m=>m.items)
    const calories=items.reduce((s,i)=>s+i.calories,0)
    const protein=items.reduce((s,i)=>s+i.proteinGrams,0)
    return {
      tool:name,title:'Nutrição',
      summary:`Nos últimos ${days} dias foram registradas ${meals.length} refeição(ões), ${calories} kcal, ${protein.toFixed(1)} g de proteína e ${water._sum.amountMl??0} ml de água.`,
      evidence:[
        {label:'Refeições',value:String(meals.length),path:'/nutrition'},
        {label:'Calorias registradas',value:String(calories),path:'/nutrition'},
        {label:'Água',value:`${water._sum.amountMl??0} ml`,path:'/nutrition'},
      ],
    }
  }

  const events=await prisma.calendarEvent.findMany({where:{userId,startsAt:{gte:new Date(),lte:addDays(new Date(),days)}},orderBy:{startsAt:'asc'}})
  return {
    tool:'get_calendar_summary',title:'Agenda',
    summary:`Você possui ${events.length} evento(s) nos próximos ${days} dias${events[0]?`; o próximo é “${events[0].title}”`:'.'}`,
    evidence:[{label:'Próximos eventos',value:String(events.length),path:'/calendar'}],
  }
}

export function composeToolAnswer(results:ToolResult[],days=7){
  if(results.length===0) return {
    answer:'Não encontrei ferramentas adequadas para responder com segurança.',
    evidence:[] as ToolResult['evidence'],
  }

  if(results.length===1) return {
    answer:results[0]!.summary,
    evidence:results[0]!.evidence,
  }

  const intro=`Visão combinada dos seus dados${days?` para um período de até ${days} dias`:''}:`
  const answer=[intro,...results.map(r=>`• ${r.title}: ${r.summary}`)].join('\n')
  return {
    answer,
    evidence:results.flatMap(r=>r.evidence).slice(0,12),
  }
}

