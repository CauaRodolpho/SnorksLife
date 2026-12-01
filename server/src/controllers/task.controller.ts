import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { taskInputSchema, taskStatusSchema } from '../validators/task.validators.js'

const startOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate())
const endOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate() + 1)

function serializeTask(task: any) {
  const now = new Date()
  const dueAt = task.dueAt ? new Date(task.dueAt) : null
  return {
    ...task,
    isOverdue: Boolean(dueAt && task.status !== 'completed' && dueAt < now),
    isDueToday: Boolean(dueAt && dueAt >= startOfDay(now) && dueAt < endOfDay(now)),
  }
}

export async function listTasks(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const tasks = await prisma.task.findMany({
    where: { userId },
    orderBy: [{ status: 'asc' }, { dueAt: 'asc' }, { createdAt: 'desc' }],
  })
  return res.json(tasks.map(serializeTask))
}

export async function getTaskSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const now = new Date()
  const todayStart = startOfDay(now)
  const tomorrowStart = endOfDay(now)

  const [total, pending, inProgress, completed, overdue, dueToday] = await Promise.all([
    prisma.task.count({ where: { userId } }),
    prisma.task.count({ where: { userId, status: 'pending' } }),
    prisma.task.count({ where: { userId, status: 'in_progress' } }),
    prisma.task.count({ where: { userId, status: 'completed' } }),
    prisma.task.count({ where: { userId, status: { not: 'completed' }, dueAt: { lt: now } } }),
    prisma.task.count({ where: { userId, dueAt: { gte: todayStart, lt: tomorrowStart } } }),
  ])

  return res.json({ total, pending, inProgress, completed, overdue, dueToday })
}

export async function createTask(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = taskInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const data = parsed.data
  const task = await prisma.task.create({
    data: {
      userId,
      title: data.title,
      description: data.description || null,
      priority: data.priority,
      status: data.status,
      dueAt: data.dueAt ? new Date(data.dueAt) : null,
      completedAt: data.status === 'completed' ? new Date() : null,
    },
  })
  return res.status(201).json(serializeTask(task))
}

export async function updateTask(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = taskInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const existing = await prisma.task.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Tarefa não encontrada.' })

  const data = parsed.data
  const task = await prisma.task.update({
    where: { id: existing.id },
    data: {
      title: data.title,
      description: data.description || null,
      priority: data.priority,
      status: data.status,
      dueAt: data.dueAt ? new Date(data.dueAt) : null,
      completedAt: data.status === 'completed' ? existing.completedAt ?? new Date() : null,
    },
  })
  return res.json(serializeTask(task))
}

export async function updateTaskStatus(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = taskStatusSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Status inválido.' })

  const existing = await prisma.task.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Tarefa não encontrada.' })

  const task = await prisma.task.update({
    where: { id: existing.id },
    data: {
      status: parsed.data.status,
      completedAt: parsed.data.status === 'completed' ? existing.completedAt ?? new Date() : null,
    },
  })
  return res.json(serializeTask(task))
}

export async function deleteTask(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const existing = await prisma.task.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Tarefa não encontrada.' })
  await prisma.task.delete({ where: { id: existing.id } })
  return res.status(204).send()
}
