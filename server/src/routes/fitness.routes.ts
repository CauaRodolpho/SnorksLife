import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { planSchema,weightSchema } from '../validators/fitness.validators.js'
export const fitnessRoutes=Router()
fitnessRoutes.use(requireAuth)
fitnessRoutes.get('/',authenticatedHandler(async(req,res)=>{
 const [plans,weights]=await Promise.all([prisma.workoutPlan.findMany({where:{userId:req.userId},orderBy:[{weekday:'asc'},{createdAt:'desc'}]}),prisma.bodyWeightEntry.findMany({where:{userId:req.userId},orderBy:{measuredOn:'desc'},take:365})])
 return res.json({plans,weights})
}))
fitnessRoutes.post('/plans',authenticatedHandler(async(req,res)=>{
 const p=planSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Ficha inválida.'})
 return res.status(201).json(await prisma.workoutPlan.create({data:{...p.data,userId:req.userId}}))
}))
fitnessRoutes.put('/plans/:id',authenticatedHandler(async(req,res)=>{
 const p=planSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Ficha inválida.'})
 const result=await prisma.workoutPlan.updateMany({where:{id:String(req.params.id),userId:req.userId},data:p.data});return result.count?res.status(204).send():res.status(404).json({message:'Ficha não encontrada.'})
}))
fitnessRoutes.post('/weight',authenticatedHandler(async(req,res)=>{
 const p=weightSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Medição inválida.'})
 const result=await prisma.bodyWeightEntry.upsert({where:{userId_measuredOn:{userId:req.userId,measuredOn:p.data.measuredOn}},create:{userId:req.userId,...p.data},update:{kilograms:p.data.kilograms}})
 return res.status(201).json(result)
}))
fitnessRoutes.delete('/:kind/:id',authenticatedHandler(async(req,res)=>{
 const where={id:String(req.params.id),userId:req.userId}
 const result=req.params.kind==='plans'?await prisma.workoutPlan.deleteMany({where}):req.params.kind==='weight'?await prisma.bodyWeightEntry.deleteMany({where}):null
 return result?.count?res.status(204).send():res.status(404).json({message:'Registro não encontrado.'})
}))
