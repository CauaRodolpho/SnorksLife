import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { habitInputSchema, toggleHabitSchema } from '../validators/habit.validators.js'

const startOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate())
const endOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate() + 1)
const dayKey = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
const addDays = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
const mondayOf = (date: Date) => {
  const day = date.getDay() || 7
  return addDays(startOfDay(date), 1 - day)
}

function currentStreak(frequency: string, targetPerWeek: number, completions: Date[]) {
  const keys = new Set(completions.map(dayKey))
  const today = startOfDay()

  if (frequency === 'weekly') {
    let streak = 0
    let weekStart = mondayOf(today)
    while (true) {
      const weekEnd = addDays(weekStart, 7)
      const count = completions.filter((date) => date >= weekStart && date < weekEnd).length
      if (count < targetPerWeek) break
      streak += 1
      weekStart = addDays(weekStart, -7)
    }
    return streak
  }

  let cursor = today
  if (!keys.has(dayKey(cursor))) cursor = addDays(cursor, -1)
  let streak = 0
  for (let guard = 0; guard < 366; guard += 1) {
    if (frequency === 'weekdays' && (cursor.getDay() === 0 || cursor.getDay() === 6)) {
      cursor = addDays(cursor, -1)
      continue
    }
    if (!keys.has(dayKey(cursor))) break
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

function consistency(frequency: string, targetPerWeek: number, completions: Date[], days = 30) {
  const from = addDays(startOfDay(), -(days - 1))
  const keys = new Set(completions.filter((d) => d >= from).map(dayKey))
  let expected = 0
  if (frequency === 'daily') expected = days
  else if (frequency === 'weekdays') {
    for (let i = 0; i < days; i += 1) {
      const d = addDays(from, i)
      if (d.getDay() !== 0 && d.getDay() !== 6) expected += 1
    }
  } else {
    expected = Math.ceil(days / 7) * targetPerWeek
  }
  return expected === 0 ? 0 : Math.min(100, Math.round((keys.size / expected) * 100))
}

function serializeHabit(habit: any) {
  const completionDates = habit.completions.map((item: { completedAt: Date }) => item.completedAt)
  const today = startOfDay()
  const tomorrow = endOfDay()
  const completedToday = completionDates.some((date: Date) => date >= today && date < tomorrow)
  const thisWeekStart = mondayOf(today)
  const thisWeekCount = completionDates.filter((date: Date) => date >= thisWeekStart).length
  return {
    id: habit.id,
    name: habit.name,
    description: habit.description,
    frequency: habit.frequency,
    targetPerWeek: habit.targetPerWeek,
    isActive: habit.isActive,
    createdAt: habit.createdAt,
    updatedAt: habit.updatedAt,
    completedToday,
    thisWeekCount,
    currentStreak: currentStreak(habit.frequency, habit.targetPerWeek, completionDates),
    consistency30d: consistency(habit.frequency, habit.targetPerWeek, completionDates),
    completions: habit.completions,
  }
}

export async function listHabits(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const habits = await prisma.habit.findMany({
    where: { userId },
    orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    include: { completions: { orderBy: { completedAt: 'desc' } } },
  })
  return res.json(habits.map(serializeHabit))
}

export async function getHabitSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const habits = await prisma.habit.findMany({
    where: { userId, isActive: true },
    include: { completions: { orderBy: { completedAt: 'desc' } } },
  })
  const serialized = habits.map(serializeHabit)
  const completedToday = serialized.filter((habit) => habit.completedToday).length
  const averageConsistency = serialized.length
    ? Math.round(serialized.reduce((sum, habit) => sum + habit.consistency30d, 0) / serialized.length)
    : 0
  const bestStreak = serialized.reduce((best, habit) => Math.max(best, habit.currentStreak), 0)

  const last7Days = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(startOfDay(), index - 6)
    const key = dayKey(date)
    const count = habits.reduce((sum, habit) => sum + (habit.completions.some((c) => dayKey(c.completedAt) === key) ? 1 : 0), 0)
    return { date: key, count }
  })

  return res.json({ activeHabits: habits.length, completedToday, averageConsistency, bestStreak, last7Days })
}

export async function createHabit(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = habitInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const habit = await prisma.habit.create({ data: { userId, ...parsed.data }, include: { completions: true } })
  return res.status(201).json(serializeHabit(habit))
}

export async function updateHabit(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = habitInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const existing = await prisma.habit.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Hábito não encontrado.' })
  const habit = await prisma.habit.update({ where: { id: existing.id }, data: parsed.data, include: { completions: true } })
  return res.json(serializeHabit(habit))
}

export async function deleteHabit(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const existing = await prisma.habit.findFirst({ where: { id: routeId(req), userId } })
  if (!existing) return res.status(404).json({ message: 'Hábito não encontrado.' })
  await prisma.habit.delete({ where: { id: existing.id } })
  return res.status(204).send()
}

export async function toggleHabit(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = toggleHabitSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ message: 'Data inválida.' })
  const habit = await prisma.habit.findFirst({ where: { id: routeId(req), userId }, include: { completions: true } })
  if (!habit) return res.status(404).json({ message: 'Hábito não encontrado.' })

  const targetDate = parsed.data.date ? new Date(parsed.data.date) : new Date()
  const from = startOfDay(targetDate)
  const to = endOfDay(targetDate)
  const existing = await prisma.habitCompletion.findFirst({ where: { habitId: habit.id, completedAt: { gte: from, lt: to } } })

  if (existing) await prisma.habitCompletion.delete({ where: { id: existing.id } })
  else await prisma.habitCompletion.create({ data: { habitId: habit.id, completedAt: targetDate } })

  const updated = await prisma.habit.findUniqueOrThrow({ where: { id: habit.id }, include: { completions: { orderBy: { completedAt: 'desc' } } } })
  return res.json(serializeHabit(updated))
}
