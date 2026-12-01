import { prisma } from '../config/prisma.js'
import type { Prisma } from '../generated/prisma/client.js'

function localParts(date:Date, timeZone:string){
  const parts=new Intl.DateTimeFormat('en-US',{
    timeZone,year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short',
  }).formatToParts(date)
  const map=Object.fromEntries(parts.map(p=>[p.type,p.value]))
  const weekdayMap:Record<string,number>={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}
  return {
    dateKey:`${map.year}-${map.month}-${map.day}`,
    hour:Number(map.hour),minute:Number(map.minute),
    weekday:weekdayMap[map.weekday!] ?? 0,
  }
}

async function executeAutomation(automation:any, prisma:Prisma.TransactionClient){
  const payload=JSON.parse(automation.payloadJson)
  if(automation.actionType==='create_task'){
    await prisma.task.create({
      data:{
        userId:automation.userId,
        title:payload.title,
        description:payload.description||null,
        priority:payload.priority||'medium',
        status:'pending',
      },
    })
    await prisma.notification.create({
      data:{
        userId:automation.userId,
        fingerprint:`automation:${automation.id}:${automation.lastRunKey ?? Date.now()}:task`,
        type:'automation',level:'info',
        title:'Rotina executada',
        message:`A tarefa “${payload.title}” foi criada automaticamente.`,
        actionPath:'/tasks',sourceType:'automation',sourceId:automation.id,
      },
    })
    return
  }


  if(automation.actionType==='habit_reminder'){
    const habit=await prisma.habit.findFirst({where:{userId:automation.userId,name:payload.habitName,isActive:true}})
    const message=payload.message || (habit ? `Lembrete: não esqueça do hábito “${habit.name}”.` : `Lembrete: ${payload.habitName}.`)
    await prisma.notification.create({
      data:{
        userId:automation.userId,
        fingerprint:`automation:${automation.id}:${automation.lastRunKey ?? Date.now()}:habit`,
        type:'automation',level:'info',
        title:'Lembrete de hábito',
        message,actionPath:'/habits',sourceType:'automation',sourceId:automation.id,
      },
    })
    return
  }

  if(automation.actionType==='custom_reminder'){
    await prisma.notification.create({
      data:{
        userId:automation.userId,
        fingerprint:`automation:${automation.id}:${automation.lastRunKey ?? Date.now()}:custom`,
        type:'automation',level:'info',
        title:payload.title,
        message:payload.message,
        actionPath:payload.actionPath || '/dashboard',
        sourceType:'automation',sourceId:automation.id,
      },
    })
    return
  }

  if(automation.actionType==='weekly_summary'){
    const now=new Date()
    const start=new Date(now.getTime()-7*24*60*60*1000)
    const [transactions,workouts,habitCompletions,tasksCompleted,goalsCompleted]=await Promise.all([
      prisma.financialTransaction.findMany({where:{userId:automation.userId,occurredAt:{gte:start,lte:now}}}),
      prisma.workout.count({where:{userId:automation.userId,performedAt:{gte:start,lte:now}}}),
      prisma.habitCompletion.count({where:{habit:{userId:automation.userId},completedAt:{gte:start,lte:now}}}),
      prisma.task.count({where:{userId:automation.userId,completedAt:{gte:start,lte:now}}}),
      prisma.goal.count({where:{userId:automation.userId,completedAt:{gte:start,lte:now}}}),
    ])
    const income=transactions.filter(x=>x.type==='income').reduce((s,x)=>s+x.amountCents,0)
    const expense=transactions.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amountCents,0)
    const money=(c:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(c/100)
    const message=[
      `Treinos: ${workouts}`,
      `Hábitos concluídos: ${habitCompletions}`,
      `Tarefas concluídas: ${tasksCompleted}`,
      `Metas concluídas: ${goalsCompleted}`,
      `Financeiro: ${money(income)} entradas / ${money(expense)} saídas`,
    ].join(' • ')
    await prisma.notification.create({
      data:{
        userId:automation.userId,
        fingerprint:`automation:${automation.id}:${automation.lastRunKey ?? Date.now()}:weekly`,
        type:'weekly_summary',level:'info',
        title:payload.title||'Resumo semanal do LifeTracker',
        message,actionPath:'/analytics',sourceType:'automation',sourceId:automation.id,
      },
    })
  }
}

export async function processDueAutomations(now=new Date()){
  const automations=await prisma.automation.findMany({where:{isEnabled:true}})
  for(const automation of automations){
    try{
      const local=localParts(now,automation.timezone)
      if(local.hour*60+local.minute < automation.hour*60+automation.minute)continue
      const days:number[]=JSON.parse(automation.daysOfWeek||'[]')
      if(automation.frequency==='weekly' && !days.includes(local.weekday))continue
      const runKey=`${local.dateKey}:${automation.hour.toString().padStart(2,'0')}:${automation.minute.toString().padStart(2,'0')}`
      if(automation.lastRunKey===runKey)continue

      await prisma.$transaction(async tx=>{
        const claimed=await tx.automation.updateMany({
          where:{id:automation.id,isEnabled:true,lastRunKey:automation.lastRunKey,updatedAt:automation.updatedAt},
          data:{lastRunKey:runKey,lastRunAt:now},
        })
        if(claimed.count!==1)return
        await executeAutomation({...automation,lastRunKey:runKey},tx)
      },{timeout:15_000})
    }catch(error){
      console.error('[automation]',{automationId:automation.id,type:error instanceof Error?error.name:'UnknownError'})
    }
  }
}

export function startAutomationScheduler(){
  let running=false
  const tick=async()=>{
    if(running)return
    running=true
    try{await processDueAutomations()}catch(error){console.error('[automation-scheduler]',{type:error instanceof Error?error.name:'UnknownError'})}finally{running=false}
  }
  const timer=setInterval(()=>void tick(),30_000)
  timer.unref()
  setTimeout(()=>void tick(),5_000).unref()
  return ()=>clearInterval(timer)
}
