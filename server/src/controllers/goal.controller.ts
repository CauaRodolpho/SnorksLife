import { recordActivity,lockRules } from '../intelligence/rules/service.js'
import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { goalInputSchema, goalProgressSchema, goalStatusSchema } from '../validators/goal.validators.js'

function serializeGoal(goal: any) {
  const now = new Date()
  const targetDate = goal.targetDate ? new Date(goal.targetDate) : null
  return {
    ...goal,
    isOverdue: Boolean(targetDate && goal.status !== 'completed' && targetDate < now),
  }
}

export async function listGoals(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const goals = await prisma.goal.findMany({
    where: { userId },
    orderBy: [{ status: 'asc' }, { targetDate: 'asc' }, { createdAt: 'desc' }],
  })
  return res.json(goals.map(serializeGoal))
}

export async function getGoalSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const now = new Date()
  const [goals, active, paused, completed, overdue] = await Promise.all([
    prisma.goal.findMany({ where: { userId }, select: { progress: true } }),
    prisma.goal.count({ where: { userId, status: 'active' } }),
    prisma.goal.count({ where: { userId, status: 'paused' } }),
    prisma.goal.count({ where: { userId, status: 'completed' } }),
    prisma.goal.count({ where: { userId, status: { not: 'completed' }, targetDate: { lt: now } } }),
  ])
  const averageProgress = goals.length ? Math.round(goals.reduce((sum, goal) => sum + goal.progress, 0) / goals.length) : 0
  return res.json({ total: goals.length, active, paused, completed, overdue, averageProgress })
}

export async function createGoal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = goalInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const data = parsed.data
  const completed = data.status === 'completed' || data.progress === 100
  const goal = await prisma.goal.create({ data: {
    userId,
    title: data.title,
    description: data.description || null,
    progress: completed ? 100 : data.progress,
    status: completed ? 'completed' : data.status,
    targetDate: data.targetDate ? new Date(data.targetDate) : null,
    completedAt: completed ? new Date() : null,
  } })
  return res.status(201).json(serializeGoal(goal))
}

export async function updateGoal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = goalInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const existing = await prisma.goal.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Meta não encontrada.' })
  const data = parsed.data
  const completed = data.status === 'completed' || data.progress === 100
  const goal = await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    const before=await tx.goal.findUniqueOrThrow({where:{id:existing.id,userId}})
    const updated=await tx.goal.update({ where: { id: existing.id }, data: {
    title: data.title,
    description: data.description || null,
    progress: completed ? 100 : data.progress,
    status: completed ? 'completed' : data.status,
    targetDate: data.targetDate ? new Date(data.targetDate) : null,
    completedAt: completed ? existing.completedAt ?? new Date() : null,
  } })
    if(completed&&before.status!=='completed'){
      await recordActivity(tx,userId,'goal:'+existing.id+':'+updated.updatedAt.getTime(),{goal:1})
    }
    return updated
  })
  return res.json(serializeGoal(goal))
}

export async function updateGoalProgress(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = goalProgressSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Progresso inválido.' })
  const existing = await prisma.goal.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Meta não encontrada.' })
  const completed = parsed.data.progress === 100
  const goal = await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    const before=await tx.goal.findUniqueOrThrow({where:{id:existing.id,userId}})
    const updated=await tx.goal.update({ where: { id: existing.id }, data: {
    progress: parsed.data.progress,
    status: completed ? 'completed' : existing.status === 'completed' ? 'active' : existing.status,
    completedAt: completed ? existing.completedAt ?? new Date() : null,
  } })
    if(completed&&before.status!=='completed'){
      await recordActivity(tx,userId,'goal:'+existing.id+':'+updated.updatedAt.getTime(),{goal:1})
    }
    return updated
  })
  return res.json(serializeGoal(goal))
}

export async function updateGoalStatus(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = goalStatusSchema.safeParse(req.body?.status)
  if (!parsed.success) return res.status(400).json({ message: 'Status inválido.' })
  const existing = await prisma.goal.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Meta não encontrada.' })
  const completed = parsed.data === 'completed'
  const goal = await prisma.$transaction(async tx=>{
    await lockRules(tx,userId)
    const before=await tx.goal.findUniqueOrThrow({where:{id:existing.id,userId}})
    const updated=await tx.goal.update({ where: { id: existing.id }, data: {
    status: parsed.data,
    progress: completed ? 100 : existing.progress,
    completedAt: completed ? existing.completedAt ?? new Date() : null,
  } })
    if(completed&&before.status!=='completed'){
      await recordActivity(tx,userId,'goal:'+existing.id+':'+updated.updatedAt.getTime(),{goal:1})
    }
    return updated
  })
  return res.json(serializeGoal(goal))
}

export async function deleteGoal(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const existing = await prisma.goal.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Meta não encontrada.' })
  await prisma.goal.delete({ where: { id: existing.id } })
  return res.status(204).send()
}
