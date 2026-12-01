import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'

type SearchResult = {
  id: string
  type: 'task' | 'goal' | 'workout' | 'event' | 'habit' | 'transaction' | 'meal'
  title: string
  subtitle: string
  path: string
  date?: string | null
}

function cleanQuery(value: unknown) {
  return typeof value === 'string' ? value.trim().slice(0, 80) : ''
}

export async function globalSearch(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const query = cleanQuery(req.query.q)

  if (query.length < 2) return res.json({ query, results: [] })

  const [tasks, goals, workouts, events, habits, transactions, meals] = await Promise.all([
    prisma.task.findMany({
      where: { userId, OR: [{ title: { contains: query } }, { description: { contains: query } }] },
      orderBy: { updatedAt: 'desc' }, take: 6,
    }),
    prisma.goal.findMany({
      where: { userId, OR: [{ title: { contains: query } }, { description: { contains: query } }] },
      orderBy: { updatedAt: 'desc' }, take: 6,
    }),
    prisma.workout.findMany({
      where: { userId, OR: [{ name: { contains: query } }, { notes: { contains: query } }] },
      orderBy: { performedAt: 'desc' }, take: 6,
    }),
    prisma.calendarEvent.findMany({
      where: { userId, OR: [{ title: { contains: query } }, { description: { contains: query } }] },
      orderBy: { startsAt: 'desc' }, take: 6,
    }),
    prisma.habit.findMany({
      where: { userId, OR: [{ name: { contains: query } }, { description: { contains: query } }] },
      orderBy: { updatedAt: 'desc' }, take: 6,
    }),
    prisma.financialTransaction.findMany({
      where: { userId, OR: [{ description: { contains: query } }, { category: { contains: query } }, { notes: { contains: query } }] },
      orderBy: { occurredAt: 'desc' }, take: 6,
    }),
    prisma.meal.findMany({
      where: { userId, OR: [{ name: { contains: query } }, { notes: { contains: query } }] },
      orderBy: { consumedAt: 'desc' }, take: 6,
    }),
  ])

  const results: SearchResult[] = [
    ...tasks.map((item) => ({ id: item.id, type: 'task' as const, title: item.title, subtitle: `Tarefa • ${item.status === 'completed' ? 'Concluída' : item.status === 'in_progress' ? 'Em andamento' : 'Pendente'}`, path: '/tasks', date: item.dueAt?.toISOString() ?? null })),
    ...goals.map((item) => ({ id: item.id, type: 'goal' as const, title: item.title, subtitle: `Meta • ${item.progress}% concluída`, path: '/goals', date: item.targetDate?.toISOString() ?? null })),
    ...workouts.map((item) => ({ id: item.id, type: 'workout' as const, title: item.name, subtitle: `Treino${item.durationMinutes ? ` • ${item.durationMinutes} min` : ''}`, path: '/workouts', date: item.performedAt.toISOString() })),
    ...events.map((item) => ({ id: item.id, type: 'event' as const, title: item.title, subtitle: 'Evento do calendário', path: '/calendar', date: item.startsAt.toISOString() })),
    ...habits.map((item) => ({ id: item.id, type: 'habit' as const, title: item.name, subtitle: `Hábito • ${item.isActive ? 'Ativo' : 'Inativo'}`, path: '/habits', date: item.updatedAt.toISOString() })),
    ...transactions.map((item) => ({ id: item.id, type: 'transaction' as const, title: item.description, subtitle: `${item.type === 'income' ? 'Receita' : 'Despesa'}${item.category ? ` • ${item.category}` : ''}`, path: '/finance', date: item.occurredAt.toISOString() })),
    ...meals.map((item) => ({ id: item.id, type: 'meal' as const, title: item.name, subtitle: 'Refeição registrada', path: '/nutrition', date: item.consumedAt.toISOString() })),
  ]

  results.sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime())
  return res.json({ query, results: results.slice(0, 24) })
}
