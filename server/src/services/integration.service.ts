import { prisma } from '../config/prisma.js'

export type EntityType='goal'|'task'|'habit'|'workout'|'event'|'finance'
const allowed=new Set<EntityType>(['goal','task','habit','workout','event','finance'])

export function isEntityType(value:string):value is EntityType{return allowed.has(value as EntityType)}

export async function entityExists(userId:string,type:EntityType,id:string){
  if(type==='goal')return Boolean(await prisma.goal.findFirst({where:{id,userId},select:{id:true}}))
  if(type==='task')return Boolean(await prisma.task.findFirst({where:{id,userId},select:{id:true}}))
  if(type==='habit')return Boolean(await prisma.habit.findFirst({where:{id,userId},select:{id:true}}))
  if(type==='workout')return Boolean(await prisma.workout.findFirst({where:{id,userId},select:{id:true}}))
  if(type==='event')return Boolean(await prisma.calendarEvent.findFirst({where:{id,userId},select:{id:true}}))
  return Boolean(await prisma.financialTransaction.findFirst({where:{id,userId},select:{id:true}}))
}

export async function integrationOptions(userId:string, linked?:Map<EntityType,Set<string>>){
  const ids=(type:EntityType)=>({in:[...(linked?.get(type)??[])]})
  const [goals,tasks,habits,workouts,events,finance]=await Promise.all([
    prisma.goal.findMany({where:{userId,...(linked?{id:ids('goal')}:{status:'active'})},orderBy:{createdAt:'desc'},take:linked?undefined:50,select:{id:true,title:true}}),
    prisma.task.findMany({where:{userId,...(linked?{id:ids('task')}:{status:{not:'completed'}})},orderBy:{createdAt:'desc'},take:linked?undefined:50,select:{id:true,title:true}}),
    prisma.habit.findMany({where:{userId,...(linked?{id:ids('habit')}:{isActive:true})},orderBy:{createdAt:'desc'},take:linked?undefined:50,select:{id:true,name:true}}),
    prisma.workout.findMany({where:{userId,...(linked?{id:ids('workout')}:{})},orderBy:{performedAt:'desc'},take:linked?undefined:50,select:{id:true,name:true,performedAt:true}}),
    prisma.calendarEvent.findMany({where:{userId,...(linked?{id:ids('event')}:{})},orderBy:{startsAt:'desc'},take:linked?undefined:50,select:{id:true,title:true,startsAt:true}}),
    prisma.financialTransaction.findMany({where:{userId,...(linked?{id:ids('finance')}:{})},orderBy:{occurredAt:'desc'},take:linked?undefined:50,select:{id:true,description:true,amountCents:true,type:true}}),
  ])
  return [
    ...goals.map(x=>({type:'goal' as const,id:x.id,title:x.title,path:'/goals'})),
    ...tasks.map(x=>({type:'task' as const,id:x.id,title:x.title,path:'/tasks'})),
    ...habits.map(x=>({type:'habit' as const,id:x.id,title:x.name,path:'/habits'})),
    ...workouts.map(x=>({type:'workout' as const,id:x.id,title:x.name,path:'/workouts'})),
    ...events.map(x=>({type:'event' as const,id:x.id,title:x.title,path:'/calendar'})),
    ...finance.map(x=>({type:'finance' as const,id:x.id,title:`${x.description} • ${(x.amountCents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}`,path:'/finance'})),
  ]
}

export async function resolveTitle(userId:string,type:EntityType,id:string){
  const options=await integrationOptions(userId,new Map([[type,new Set([id])]]))
  return options.find(x=>x.type===type&&x.id===id) ?? null
}

export async function integrationGraph(userId:string){
  const links=await prisma.lifeLink.findMany({where:{userId},orderBy:{createdAt:'desc'}})
  const linked=new Map<EntityType,Set<string>>()
  for(const link of links){
    for(const [type,id] of [[link.sourceType,link.sourceId],[link.targetType,link.targetId]]){
      if(!isEntityType(type!))continue
      const bucket=linked.get(type)??new Set<string>()
      bucket.add(id!)
      linked.set(type,bucket)
    }
  }
  const options=await integrationOptions(userId,linked)
  const map=new Map(options.map(x=>[`${x.type}:${x.id}`,x]))
  return links.map(link=>({
    id:link.id,label:link.label,createdAt:link.createdAt,
    source:map.get(`${link.sourceType}:${link.sourceId}`)??{type:link.sourceType,id:link.sourceId,title:'Registro indisponível',path:'/dashboard'},
    target:map.get(`${link.targetType}:${link.targetId}`)??{type:link.targetType,id:link.targetId,title:'Registro indisponível',path:'/dashboard'},
  }))
}
