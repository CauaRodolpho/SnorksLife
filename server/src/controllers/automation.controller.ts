import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { automationInputSchema, normalizeAutomationPayload } from '../validators/automation.validators.js'

function view(item:any){
  return {
    ...item,
    daysOfWeek:JSON.parse(item.daysOfWeek||'[]'),
    payload:JSON.parse(item.payloadJson),
    payloadJson:undefined,
  }
}

export async function listAutomations(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const rows=await prisma.automation.findMany({where:{userId},orderBy:{createdAt:'desc'}})
  return res.json({automations:rows.map(view)})
}

export async function createAutomation(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const parsed=automationInputSchema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:parsed.error.issues[0]?.message??'Dados inválidos.'})
  const payload=normalizeAutomationPayload(parsed.data.actionType,parsed.data.payload)
  const item=await prisma.automation.create({data:{
    userId,name:parsed.data.name,actionType:parsed.data.actionType,
    payloadJson:JSON.stringify(payload),frequency:parsed.data.frequency,
    daysOfWeek:JSON.stringify(parsed.data.daysOfWeek),hour:parsed.data.hour,minute:parsed.data.minute,
    timezone:parsed.data.timezone,isEnabled:parsed.data.isEnabled,
  }})
  return res.status(201).json({automation:view(item)})
}

export async function updateAutomation(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const parsed=automationInputSchema.safeParse(req.body)
  if(!parsed.success)return res.status(400).json({message:parsed.error.issues[0]?.message??'Dados inválidos.'})
  const existing=await prisma.automation.findFirst({where:{id:routeId(req),userId}})
  if(!existing)return res.status(404).json({message:'Automação não encontrada.'})
  const payload=normalizeAutomationPayload(parsed.data.actionType,parsed.data.payload)
  const item=await prisma.automation.update({where:{id:existing.id},data:{
    name:parsed.data.name,actionType:parsed.data.actionType,payloadJson:JSON.stringify(payload),
    frequency:parsed.data.frequency,daysOfWeek:JSON.stringify(parsed.data.daysOfWeek),
    hour:parsed.data.hour,minute:parsed.data.minute,timezone:parsed.data.timezone,
    isEnabled:parsed.data.isEnabled,lastRunKey:null,
  }})
  return res.json({automation:view(item)})
}

export async function toggleAutomation(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const existing=await prisma.automation.findFirst({where:{id:routeId(req),userId}})
  if(!existing)return res.status(404).json({message:'Automação não encontrada.'})
  const item=await prisma.automation.update({where:{id:existing.id},data:{isEnabled:!existing.isEnabled}})
  return res.json({automation:view(item)})
}

export async function deleteAutomation(req:Request,res:Response){
  const {userId}=req as AuthenticatedRequest
  const existing=await prisma.automation.findFirst({where:{id:routeId(req),userId}})
  if(!existing)return res.status(404).json({message:'Automação não encontrada.'})
  await prisma.automation.delete({where:{id:existing.id}})
  return res.status(204).send()
}
