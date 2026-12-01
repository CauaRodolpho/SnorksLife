import { routeId } from '../utils/request-params.js'
import type { Request,Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { entityExists,integrationGraph,integrationOptions,isEntityType } from '../services/integration.service.js'

const schema=z.object({
  sourceType:z.string(),
  sourceId:z.string().min(1),
  targetType:z.string(),
  targetId:z.string().min(1),
  label:z.string().trim().max(100).optional().nullable(),
})

export async function listIntegrationOptions(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  return res.json({options:await integrationOptions(userId)})
}
export async function listIntegrations(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  return res.json({links:await integrationGraph(userId)})
}
export async function createIntegration(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const parsed=schema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:'Conexão inválida.'})
  const {sourceType,sourceId,targetType,targetId,label}=parsed.data
  if(!isEntityType(sourceType)||!isEntityType(targetType))return res.status(400).json({message:'Tipo de módulo inválido.'})
  if(sourceType===targetType&&sourceId===targetId)return res.status(400).json({message:'Um registro não pode ser conectado a ele mesmo.'})
  const [sourceOk,targetOk]=await Promise.all([entityExists(userId,sourceType,sourceId),entityExists(userId,targetType,targetId)])
  if(!sourceOk||!targetOk)return res.status(404).json({message:'Um dos registros não foi encontrado.'})
  const item=await prisma.lifeLink.upsert({
    where:{userId_sourceType_sourceId_targetType_targetId:{userId,sourceType,sourceId,targetType,targetId}},
    update:{label:label||null},
    create:{userId,sourceType,sourceId,targetType,targetId,label:label||null},
  })
  return res.status(201).json({link:item})
}
export async function deleteIntegration(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const item=await prisma.lifeLink.findFirst({where:{id:routeId(req),userId}})
  if(!item)return res.status(404).json({message:'Conexão não encontrada.'})
  await prisma.lifeLink.delete({where:{id:item.id}})
  return res.status(204).send()
}
