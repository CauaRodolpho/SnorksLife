import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma.js'
import { authenticatedHandler as auth } from '../middleware/auth.middleware.js'
import { definition, describeRule } from '../intelligence/rules/engine.js'
import { lockRules } from '../intelligence/rules/service.js'
export const activityRoutes=Router()
activityRoutes.get('/',auth(async(req,res)=>{
  const userId=req.userId
  const [rules,pending,history,goals]=await Promise.all([
    prisma.activityRule.findMany({where:{userId},orderBy:{createdAt:'desc'}}),
    prisma.activityReward.findMany({where:{userId,status:'pending'},orderBy:{createdAt:'asc'},take:50}),
    prisma.activityReward.findMany({where:{userId,status:{not:'pending'}},orderBy:{createdAt:'desc'},take:30}),
    prisma.savingsGoal.findMany({where:{userId},select:{id:true,name:true,savedCents:true,targetCents:true}}),
  ])
  return res.json({rules:rules.map(r=>{
    const spec=definition.parse(JSON.parse(r.definition))
    return {id:r.id,enabled:r.enabled,spec,progress:JSON.parse(r.progress),...describeRule(spec)}
  }),rewards:[...pending,...history].map(r=>({...r,cents:Number(r.cents)})),goals})
}))
activityRoutes.patch('/:id',auth(async(req,res)=>{
  const userId=req.userId,id=String(req.params.id)
  const parsed=z.union([z.object({enabled:z.boolean()}).strict(),z.object({spec:definition}).strict()]).safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:'Revise as condições e a recompensa.'})
  const input=parsed.data
  const result=await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    return tx.activityRule.updateMany({where:{id,userId},data:'enabled' in input?{enabled:input.enabled}:{definition:JSON.stringify(input.spec),progress:'{}'}})
  })
  return result.count?res.status(204).send():res.status(404).json({message:'Regra não encontrada.'})
}))
activityRoutes.delete('/:id',auth(async(req,res)=>{
  const userId=req.userId
  const result=await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    return tx.activityRule.deleteMany({where:{userId,id:String(req.params.id)}})
  })
  return result.count?res.status(204).send():res.status(404).json({message:'Regra não encontrada.'})
}))
activityRoutes.post('/rewards/:id',auth(async(req,res)=>{
  const parsed=z.discriminatedUnion('decision',[z.object({decision:z.literal('dismiss')}).strict(),z.object({decision:z.literal('confirm'),goalId:z.string().min(1),cents:z.number().int().positive().max(2000000000)}).strict()]).safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:'Revise o valor e o destino.'})
  const input=parsed.data,userId=req.userId,id=String(req.params.id)
  const result=await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    const reward=await tx.activityReward.findFirst({where:{userId,id,status:'pending'}})
    if(!reward)return 'Pendência indisponível ou já resolvida.'
    let destination:string|null=null
    if(input.decision==='confirm'){
      if(reward.cents!==BigInt(input.cents))return 'O valor mudou. Atualize a página.'
      const goal=await tx.savingsGoal.findFirst({where:{userId,id:input.goalId}})
      if(!goal)return 'Escolha uma meta de economia válida.'
      const saved=await tx.savingsGoal.updateMany({where:{id:goal.id,userId,savedCents:{lte:2000000000-input.cents}},data:{savedCents:{increment:input.cents}}})
      if(!saved.count)return 'O valor ultrapassa o limite da meta.'
      destination=goal.name
    }
    await tx.activityReward.update({where:{id},data:{status:destination?'confirmed':'dismissed',destination,resolvedAt:new Date()}})
    await tx.notification.updateMany({where:{userId,fingerprint:'reward:'+id},data:{readAt:new Date(),dismissedAt:new Date()}})
    return null
  })
  return result?res.status(409).json({message:result}):res.status(204).send()
}))

activityRoutes.post('/',auth(async(req,res)=>{
  const parsed=definition.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:'Confira as condições e a recompensa.'})
  const userId=req.userId
  const created=await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    if(await tx.activityRule.count({where:{userId}})>=20)return null
    return tx.activityRule.create({data:{userId,definition:JSON.stringify(parsed.data)}})
  })
  return created?res.status(201).json({id:created.id}):res.status(409).json({message:'Limite de 20 regras atingido.'})
}))
