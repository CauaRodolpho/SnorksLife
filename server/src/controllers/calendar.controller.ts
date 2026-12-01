import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { calendarEventInputSchema, calendarRangeSchema } from '../validators/calendar.validators.js'

type CalendarItem = {
  id: string
  sourceId: string
  source: 'event' | 'task' | 'workout' | 'goal'
  title: string
  description: string | null
  startsAt: Date
  endsAt: Date | null
  status?: string
  editable: boolean
}

export async function listCalendarItems(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsedRange = calendarRangeSchema.safeParse({ from: req.query.from, to: req.query.to })
  if (!parsedRange.success) {
    return res.status(400).json({ message: parsedRange.error.issues[0]?.message ?? 'Intervalo inválido.' })
  }

  const from = new Date(parsedRange.data.from)
  const to = new Date(parsedRange.data.to)

  const [events, tasks, workouts, goals] = await Promise.all([
    prisma.calendarEvent.findMany({
      where: { userId, startsAt: { gte: from, lte: to } },
      orderBy: { startsAt: 'asc' },
    }),
    prisma.task.findMany({
      where: { userId, dueAt: { gte: from, lte: to } },
      orderBy: { dueAt: 'asc' },
    }),
    prisma.workout.findMany({
      where: { userId, performedAt: { gte: from, lte: to } },
      orderBy: { performedAt: 'asc' },
    }),
    prisma.goal.findMany({
      where: { userId, targetDate: { gte: from, lte: to } },
      orderBy: { targetDate: 'asc' },
    }),
  ])

  const items: CalendarItem[] = [
    ...events.map((event) => ({
      id: `event:${event.id}`,
      sourceId: event.id,
      source: 'event' as const,
      title: event.title,
      description: event.description,
      startsAt: event.startsAt,
      endsAt: event.endsAt,
      editable: true,
    })),
    ...tasks.filter((task) => task.dueAt).map((task) => ({
      id: `task:${task.id}`,
      sourceId: task.id,
      source: 'task' as const,
      title: task.title,
      description: task.description,
      startsAt: task.dueAt!,
      endsAt: null,
      status: task.status,
      editable: false,
    })),
    ...workouts.map((workout) => ({
      id: `workout:${workout.id}`,
      sourceId: workout.id,
      source: 'workout' as const,
      title: workout.name,
      description: workout.notes,
      startsAt: workout.performedAt,
      endsAt: workout.durationMinutes
        ? new Date(workout.performedAt.getTime() + workout.durationMinutes * 60_000)
        : null,
      editable: false,
    })),
    ...goals.filter((goal) => goal.targetDate).map((goal) => ({
      id: `goal:${goal.id}`,
      sourceId: goal.id,
      source: 'goal' as const,
      title: goal.title,
      description: goal.description,
      startsAt: goal.targetDate!,
      endsAt: null,
      status: goal.status,
      editable: false,
    })),
  ].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())

  return res.json(items)
}

export async function getCalendarSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const weekEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7)

  const [eventsToday, tasksToday, workoutsToday, goalsToday, upcomingEvents] = await Promise.all([
    prisma.calendarEvent.count({ where: { userId, startsAt: { gte: todayStart, lt: tomorrowStart } } }),
    prisma.task.count({ where: { userId, dueAt: { gte: todayStart, lt: tomorrowStart } } }),
    prisma.workout.count({ where: { userId, performedAt: { gte: todayStart, lt: tomorrowStart } } }),
    prisma.goal.count({ where: { userId, targetDate: { gte: todayStart, lt: tomorrowStart } } }),
    prisma.calendarEvent.count({ where: { userId, startsAt: { gte: now, lt: weekEnd } } }),
  ])

  return res.json({
    today: eventsToday + tasksToday + workoutsToday + goalsToday,
    eventsToday,
    tasksToday,
    workoutsToday,
    goalsToday,
    upcomingEvents,
  })
}

export async function createCalendarEvent(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = calendarEventInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const event = await prisma.calendarEvent.create({
    data: {
      userId,
      title: parsed.data.title,
      description: parsed.data.description || null,
      startsAt: new Date(parsed.data.startsAt),
      endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
    },
  })

  return res.status(201).json(event)
}

export async function updateCalendarEvent(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = calendarEventInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const existing = await prisma.calendarEvent.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Evento não encontrado.' })

  const event = await prisma.calendarEvent.update({
    where: { id: existing.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      startsAt: new Date(parsed.data.startsAt),
      endsAt: parsed.data.endsAt ? new Date(parsed.data.endsAt) : null,
    },
  })

  return res.json(event)
}

export async function deleteCalendarEvent(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const existing = await prisma.calendarEvent.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Evento não encontrado.' })
  await prisma.calendarEvent.delete({ where: { id: existing.id } })
  return res.status(204).send()
}
