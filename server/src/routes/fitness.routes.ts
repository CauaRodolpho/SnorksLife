import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { planSchema,weightSchema,draftSchema,catalogEntrySchema,cardioSchema } from '../validators/fitness.validators.js'
export const fitnessRoutes=Router()
fitnessRoutes.use(requireAuth)
fitnessRoutes.get('/',authenticatedHandler(async(req,res)=>{
 const [plans,weights]=await Promise.all([prisma.workoutPlan.findMany({where:{userId:req.userId},orderBy:[{weekday:'asc'},{createdAt:'desc'}]}),prisma.bodyWeightEntry.findMany({where:{userId:req.userId},orderBy:{measuredOn:'desc'},take:365})])
 return res.json({plans,weights})
}))
fitnessRoutes.get('/exercises',authenticatedHandler(async(req,res)=>res.json({entries:await prisma.fitnessCatalogEntry.findMany({where:{userId:req.userId},take:500,orderBy:{name:'asc'}})})))
fitnessRoutes.post('/exercises',authenticatedHandler(async(req,res)=>{
 const p=catalogEntrySchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Exercício inválido.'})
 const normalizedName=p.data.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ')
 const existing=await prisma.fitnessCatalogEntry.findUnique({where:{userId_normalizedName:{userId:req.userId,normalizedName}}})
 if(!existing&&await prisma.fitnessCatalogEntry.count({where:{userId:req.userId}})>=500)return res.status(409).json({message:'Limite de exercícios pessoais atingido.'})
 return res.json(await prisma.fitnessCatalogEntry.upsert({where:{userId_normalizedName:{userId:req.userId,normalizedName}},create:{...p.data,userId:req.userId,normalizedName},update:p.data}))
}))
fitnessRoutes.delete('/exercises/:id',authenticatedHandler(async(req,res)=>{
 const r=await prisma.fitnessCatalogEntry.deleteMany({where:{id:String(req.params.id),userId:req.userId}});return r.count?res.status(204).send():res.status(404).json({message:'Exercício não encontrado.'})
}))
fitnessRoutes.get('/cardio',authenticatedHandler(async(req,res)=>res.json({entries:await prisma.cardioEntry.findMany({where:{userId:req.userId},take:500,orderBy:[{performedOn:'desc'},{createdAt:'desc'}]})})))
fitnessRoutes.post('/cardio',authenticatedHandler(async(req,res)=>{
 const p=cardioSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Registro de cardio inválido.'})
 return res.status(201).json(await prisma.cardioEntry.create({data:{...p.data,userId:req.userId}}))
}))
fitnessRoutes.put('/cardio/:id',authenticatedHandler(async(req,res)=>{
 const p=cardioSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Registro de cardio inválido.'})
 const r=await prisma.cardioEntry.updateMany({where:{id:String(req.params.id),userId:req.userId},data:p.data});return r.count?res.status(204).send():res.status(404).json({message:'Registro não encontrado.'})
}))
fitnessRoutes.delete('/cardio/:id',authenticatedHandler(async(req,res)=>{
 const r=await prisma.cardioEntry.deleteMany({where:{id:String(req.params.id),userId:req.userId}});return r.count?res.status(204).send():res.status(404).json({message:'Registro não encontrado.'})
}))
fitnessRoutes.get('/draft',authenticatedHandler(async(req,res)=>{
 const draft=await prisma.workoutDraft.findUnique({where:{userId:req.userId}})
 return res.json({draft:draft?.payload??null})
}))
fitnessRoutes.put('/draft',authenticatedHandler(async(req,res)=>{
 const d=draftSchema.safeParse(req.body);if(!d.success)return res.status(400).json({message:'Rascunho inválido.'})
 await prisma.workoutDraft.upsert({where:{userId:req.userId},create:{userId:req.userId,payload:d.data},update:{payload:d.data}})
 return res.status(204).send()
}))
fitnessRoutes.delete('/draft',authenticatedHandler(async(req,res)=>{
 await prisma.workoutDraft.deleteMany({where:{userId:req.userId}});return res.status(204).send()
}))
fitnessRoutes.post('/plans',authenticatedHandler(async(req,res)=>{
 const p=planSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Ficha inválida.'})
 return res.status(201).json(await prisma.workoutPlan.create({data:{...p.data,userId:req.userId}}))
}))
fitnessRoutes.put('/plans/:id',authenticatedHandler(async(req,res)=>{
 const p=planSchema.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Ficha inválida.'})
 const result=await prisma.workoutPlan.updateMany({where:{id:String(req.params.id),userId:req.userId},data:{...p.data,details:p.data.details??p.data.exercises.map(name=>({name,sets:1,reps:null,weightKg:null,restSeconds:null}))}});return result.count?res.status(204).send():res.status(404).json({message:'Ficha não encontrada.'})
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
