import { prisma } from '../../config/prisma.js'
import { normalizeQuestion } from '../context/safe-query.js'
import type { AssistantAnswer } from '../../services/assistant.service.js'
const priority:Record<string,number>={high:0,medium:1,low:2}
export function prioritize<T extends {priority:string;dueAt:Date|null}>(tasks:readonly T[],now=new Date()){
  return [...tasks].sort((a,b)=>{
    const overdue=(x:T)=>x.dueAt&&x.dueAt<now?0:1
    return overdue(a)-overdue(b)||(priority[a.priority]??3)-(priority[b.priority]??3)||(+ (a.dueAt??new Date(8640000000000000)))-(+ (b.dueAt??new Date(8640000000000000)))
  })
}
export function isPlanningRequest(question:string){
  return /^(?:por favor,?\s*|(?:eu )?quero que (?:voce|vc)\s+|me ajuda a\s+)?(?:planeje|planejar|organize|organizar|monte|montar|ajude a planejar)\s+(?:o meu |a minha |meu |minha |o |a )?(?:dia|semana|rotina)\b/.test(normalizeQuestion(question))
}
export async function planDay(userId:string,question:string):Promise<AssistantAnswer|null>{
  if(!isPlanningRequest(question))return null
  const days=/\bsemana\b/.test(normalizeQuestion(question))?7:1
  const now=new Date(),end=new Date(now.getTime()+days*86400000)
  const [tasks,events,habits,goals,plans,settings,books]=await Promise.all([
    prisma.task.findMany({where:{userId,status:{not:'completed'},OR:[{dueAt:{lt:end}},{dueAt:null}]},orderBy:{dueAt:'asc'},take:100,select:{title:true,priority:true,dueAt:true}}),
    prisma.calendarEvent.findMany({where:{userId,startsAt:{gte:now,lt:end}},orderBy:{startsAt:'asc'},take:20,select:{title:true,startsAt:true}}),
    prisma.habit.findMany({where:{userId,isActive:true},take:10,select:{name:true}}),
    prisma.goal.findMany({where:{userId,status:'active'},take:5,select:{title:true}}),
    prisma.workoutPlan.findMany({where:{userId},select:{name:true,weekday:true},orderBy:{weekday:'asc'},take:14}),
    prisma.userSettings.findUnique({where:{userId},select:{assistantFocus:true}}),
    prisma.libraryBook.findMany({where:{userId,progress:{lt:100}},select:{title:true,progress:true},orderBy:{updatedAt:'desc'},take:3}),
  ])
  const priorities=prioritize(tasks,now).slice(0,5)
  const formatter=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'})
  const focus=settings?.assistantFocus??'balanced'
  const focusAdvice:Record<string,string>={
    balanced:'Equilibre tarefas e descanso conforme sua disponibilidade.',
    reading:'Priorize um bloco de leitura: '+(books.map(b=>b.title+' ('+b.progress+'%)').join('; ')||'escolha uma leitura')+'.',
    fitness:'Reserve um bloco para a ficha de treino adequada e recuperação, sem sobrepor compromissos.',
    study:'Reserve um bloco de foco para estudar e inclua pausas conforme sua disponibilidade.',
    organization:'Revise as tarefas atrasadas e os próximos compromissos primeiro.',
  }
  const sections=[
    'Sugestão de organização para '+(days===1?'as próximas 24 horas':'os próximos 7 dias')+'. Nada foi alterado.',
    'Seu foco escolhido: '+(focusAdvice[focus]??focusAdvice.balanced),
    'Compromissos fixos: '+(events.map(e=>e.title+' ('+formatter.format(e.startsAt)+')').join('; ')||'nenhum registrado no intervalo')+'.',
    'Prioridades: '+(priorities.map(t=>t.title+(t.dueAt?' — '+formatter.format(t.dueAt):' — sem prazo')).join('; ')||'nenhuma tarefa encontrada')+'.',
    'Hábitos ativos: '+(habits.map(h=>h.name).join('; ')||'nenhum cadastrado')+'.',
    'Metas ativas: '+(goals.map(g=>g.title).join('; ')||'nenhuma cadastrada')+'.',
    'Fichas semanais cadastradas: '+(plans.map(p=>p.name).join('; ')||'nenhuma cadastrada')+'.',
    'Reserve horários livres no calendário conforme a duração real das atividades. Você pode registrar uma tarefa ou evento específico pelo assistente para revisar antes de confirmar.'
  ]
  return {intent:'planning.suggestion',answer:sections.join('\n\n'),evidence:[{label:'Compromissos encontrados',value:String(events.length),path:'/calendar'},{label:'Prioridades sugeridas',value:String(priorities.length),path:'/tasks'},{label:'Metas listadas',value:String(goals.length),path:'/goals'}],suggestions:['Crie uma tarefa para revisar minhas prioridades amanhã.','Como foi minha semana no geral?']}
}
