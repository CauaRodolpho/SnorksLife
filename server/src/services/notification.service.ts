import { prisma } from '../config/prisma.js'
import { sendPushToUser } from './push.service.js'

const startOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate())
const endOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate() + 1)
const addDays = (value: Date, amount: number) => new Date(value.getFullYear(), value.getMonth(), value.getDate() + amount)
const dayKey = (value = new Date()) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
const mondayOf = (date: Date) => {
  const day = date.getDay() || 7
  return addDays(startOfDay(date), 1 - day)
}

function weekKey(value = new Date()) {
  const monday = mondayOf(value)
  return dayKey(monday)
}

interface Candidate {
  fingerprint: string
  type: string
  level?: 'info' | 'warning' | 'success'
  title: string
  message: string
  actionPath?: string
  sourceType?: string
  sourceId?: string
}

async function createCandidate(userId: string, candidate: Candidate) {
  const existing = await prisma.notification.findUnique({
    where: { userId_fingerprint: { userId, fingerprint: candidate.fingerprint } },
    select: { id: true },
  })

  if (existing) {
    await prisma.notification.update({
      where: { id: existing.id },
      data: {
        title: candidate.title,
        message: candidate.message,
        level: candidate.level ?? 'info',
        actionPath: candidate.actionPath ?? null,
      },
    })
    return
  }

  await prisma.notification.create({
    data: {
      userId,
      fingerprint: candidate.fingerprint,
      type: candidate.type,
      level: candidate.level ?? 'info',
      title: candidate.title,
      message: candidate.message,
      actionPath: candidate.actionPath ?? null,
      sourceType: candidate.sourceType ?? null,
      sourceId: candidate.sourceId ?? null,
    },
  })

  await sendPushToUser(userId, {
    title: candidate.title,
    body: candidate.message,
    url: candidate.actionPath ?? '/notifications',
    tag: candidate.fingerprint,
    level: candidate.level ?? 'info',
  })
}

export async function syncUserNotifications(userId: string) {
  const settings = await prisma.userSettings.upsert({
    where: { userId },
    update: {},
    create: { userId },
  })
  if (!settings.notifications) return

  const now = new Date()
  const todayStart = startOfDay(now)
  const tomorrowStart = endOfDay(now)
  const today = dayKey(now)
  const candidates: Candidate[] = []

  if (settings.taskReminders) {
    const tasks = await prisma.task.findMany({
      where: { userId, status: { not: 'completed' }, dueAt: { not: null } },
      orderBy: { dueAt: 'asc' },
    })
    for (const task of tasks) {
      const due = task.dueAt!
      if (due < now) {
        candidates.push({ fingerprint: `task-overdue:${task.id}`, type: 'task', level: 'warning', title: 'Tarefa atrasada', message: `“${task.title}” passou do prazo.`, actionPath: '/tasks', sourceType: 'task', sourceId: task.id })
      } else if (due >= todayStart && due < tomorrowStart) {
        candidates.push({ fingerprint: `task-today:${task.id}:${today}`, type: 'task', level: 'info', title: 'Tarefa para hoje', message: `“${task.title}” vence hoje.`, actionPath: '/tasks', sourceType: 'task', sourceId: task.id })
      }
    }
  }

  const upcomingEvents = await prisma.calendarEvent.findMany({
    where: { userId, startsAt: { gte: now, lte: new Date(now.getTime() + 24 * 60 * 60 * 1000) } },
    orderBy: { startsAt: 'asc' },
  })
  for (const event of upcomingEvents) {
    candidates.push({ fingerprint: `event-upcoming:${event.id}`, type: 'calendar', level: 'info', title: 'Compromisso próximo', message: `“${event.title}” está chegando.`, actionPath: '/calendar', sourceType: 'calendarEvent', sourceId: event.id })
  }

  if (settings.habitReminders) {
    const habits = await prisma.habit.findMany({
      where: { userId, isActive: true },
      include: { completions: { where: { completedAt: { gte: mondayOf(now), lt: tomorrowStart } } } },
    })
    for (const habit of habits) {
      const completedToday = habit.completions.some((item) => item.completedAt >= todayStart && item.completedAt < tomorrowStart)
      const eligibleToday = habit.frequency === 'daily' || (habit.frequency === 'weekdays' && now.getDay() !== 0 && now.getDay() !== 6) || (habit.frequency === 'weekly' && habit.completions.length < habit.targetPerWeek)
      if (!completedToday && eligibleToday) {
        candidates.push({ fingerprint: `habit-pending:${habit.id}:${today}`, type: 'habit', level: 'info', title: 'Hábito pendente', message: `Você ainda não concluiu “${habit.name}” hoje.`, actionPath: '/habits', sourceType: 'habit', sourceId: habit.id })
      }
    }
  }

  if (settings.goalReminders) {
    const goals = await prisma.goal.findMany({ where: { userId, status: 'active', targetDate: { not: null } } })
    for (const goal of goals) {
      const target = goal.targetDate!
      const days = Math.ceil((target.getTime() - now.getTime()) / 86400000)
      if (target < now) candidates.push({ fingerprint: `goal-overdue:${goal.id}`, type: 'goal', level: 'warning', title: 'Meta fora do prazo', message: `“${goal.title}” está com ${goal.progress}% e o prazo terminou.`, actionPath: '/goals', sourceType: 'goal', sourceId: goal.id })
      else if (days <= 7) candidates.push({ fingerprint: `goal-deadline:${goal.id}:${dayKey(target)}`, type: 'goal', level: 'info', title: 'Prazo de meta próximo', message: `“${goal.title}” está com ${goal.progress}% e vence em ${Math.max(days, 0)} dia(s).`, actionPath: '/goals', sourceType: 'goal', sourceId: goal.id })
    }
  }

  if (settings.nutritionReminders) {
    const [mealCount, water, goal] = await Promise.all([
      prisma.meal.count({ where: { userId, consumedAt: { gte: todayStart, lt: tomorrowStart } } }),
      prisma.waterIntake.aggregate({ where: { userId, consumedAt: { gte: todayStart, lt: tomorrowStart } }, _sum: { amountMl: true } }),
      prisma.nutritionGoal.findUnique({ where: { userId } }),
    ])
    if (mealCount === 0) candidates.push({ fingerprint: `nutrition-meal:${today}`, type: 'nutrition', title: 'Nutrição sem registros', message: 'Você ainda não registrou nenhuma refeição hoje.', actionPath: '/nutrition' })
    const waterMl = water._sum.amountMl ?? 0
    if (goal?.waterTargetMl && waterMl < goal.waterTargetMl) candidates.push({ fingerprint: `nutrition-water:${today}`, type: 'nutrition', title: 'Hidratação em andamento', message: `Você registrou ${waterMl} ml de ${goal.waterTargetMl} ml de água hoje.`, actionPath: '/nutrition' })
  }

  if (settings.workoutReminders) {
    const workoutToday = await prisma.workout.count({ where: { userId, performedAt: { gte: todayStart, lt: tomorrowStart } } })
    if (workoutToday === 0) candidates.push({ fingerprint: `workout-pending:${today}`, type: 'workout', title: 'Treino ainda não registrado', message: 'Nenhum treino foi registrado hoje.', actionPath: '/workouts' })
  }

  if (settings.weeklySummary && now.getDay() === 1) {
    candidates.push({ fingerprint: `weekly-summary:${weekKey(now)}`, type: 'summary', level: 'success', title: 'Resumo semanal disponível', message: 'Confira seus dados da semana e veja sua evolução no Analytics.', actionPath: '/analytics' })
  }

  await Promise.all(candidates.map((candidate) => createCandidate(userId, candidate)))
}
