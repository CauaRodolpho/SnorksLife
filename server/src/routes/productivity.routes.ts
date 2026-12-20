import { recordActivity } from '../intelligence/rules/service.js'
import { Router } from 'express'
import { prisma } from '../config/prisma.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { focusInput } from '../validators/productivity.validators.js'
export const productivityRoutes=Router()
productivityRoutes.use(requireAuth)
productivityRoutes.get('/',authenticatedHandler(async(req,res)=>{
 const [active,history]=await Promise.all([prisma.focusSession.findFirst({where:{userId:req.userId,endedAt:null}}),prisma.focusSession.findMany({where:{userId:req.userId,endedAt:{not:null}},orderBy:{startedAt:'desc'},take:200})])
 return res.json({active,history,serverNow:new Date()})
}))
productivityRoutes.post('/',authenticatedHandler(async(req,res)=>{
 const p=focusInput.safeParse(req.body);if(!p.success)return res.status(400).json({message:'Sessão inválida.'})
 try{return res.status(201).json(await prisma.focusSession.create({data:{userId:req.userId,...p.data}}))}
 catch(e){if(typeof e==='object'&&e!==null&&'code' in e&&e.code==='P2002')return res.status(409).json({message:'Já existe uma sessão em andamento.'});throw e}
}))
productivityRoutes.post('/:id/finish',authenticatedHandler(async(req,res)=>{
 const result=await prisma.$transaction(async tx=>{
   const endedAt=new Date(),id=String(req.params.id),userId=req.userId
   const closed=await tx.focusSession.updateMany({where:{id,userId,endedAt:null},data:{endedAt}})
   if(closed.count){
     const session=await tx.focusSession.findUniqueOrThrow({where:{id}})
     if(session.category==='study')await recordActivity(tx,userId,'focus:'+id,{study:Math.max(0,Math.floor((endedAt.getTime()-session.startedAt.getTime())/60000))})
   }
   return closed
 })
 return result.count?res.status(204).send():res.status(404).json({message:'Sessão ativa não encontrada.'})
}))
productivityRoutes.delete('/:id',authenticatedHandler(async(req,res)=>{
 const result=await prisma.focusSession.deleteMany({where:{id:String(req.params.id),userId:req.userId}})
 return result.count?res.status(204).send():res.status(404).json({message:'Sessão não encontrada.'})
}))
