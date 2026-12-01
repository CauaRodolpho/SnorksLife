import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { buildInsights } from '../services/insight.service.js'
import { focusLevelFromScore } from '../utils/insight-math.js'

type ActivityItem = {
  id: string
  type: 'finance' | 'workout' | 'nutrition' | 'task' | 'habit' | 'event' | 'goal'
  title: string
  description: string
  occurredAt: Date
  href: string
}

function asDate(value: unknown, fallback: Date) {
  if (typeof value !== 'string') return fallback
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? fallback : parsed
}

export async function getDashboard(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const now = new Date()
  const defaultDayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const defaultDayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const dayStart = asDate(req.query.from, defaultDayStart)
  const dayEnd = asDate(req.query.to, defaultDayEnd)
  const thirtyDaysAgo = new Date(now)
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const upcomingLimit = new Date(now)
  upcomingLimit.setDate(upcomingLimit.getDate() + 7)

  const [
    transactions,
    workoutsCount,
    habitsCompletedToday,
    pendingTasks,
    activeGoalsCount,
    futureEventsCount,
    todayTasks,
    todayHabits,
    todayEvents,
    recentTransactions,
    recentWorkouts,
    recentMeals,
    recentCompletedTasks,
    recentHabitCompletions,
    finance30Transactions,
    latestWorkout,
    activeGoals,
    upcomingEvents,
  ] = await Promise.all([
    prisma.financialTransaction.findMany({ where: { userId }, select: { type: true, amountCents: true } }),
    prisma.workout.count({ where: { userId } }),
    prisma.habitCompletion.count({ where: { habit: { userId }, completedAt: { gte: dayStart, lt: dayEnd } } }),
    prisma.task.count({ where: { userId, status: { not: 'completed' } } }),
    prisma.goal.count({ where: { userId, status: 'active' } }),
    prisma.calendarEvent.count({ where: { userId, startsAt: { gte: now } } }),
    prisma.task.findMany({
      where: { userId, dueAt: { gte: dayStart, lt: dayEnd }, status: { not: 'completed' } },
      orderBy: [{ priority: 'asc' }, { dueAt: 'asc' }],
      take: 6,
      select: { id: true, title: true, priority: true, status: true, dueAt: true },
    }),
    prisma.habit.findMany({
      where: { userId, isActive: true },
      orderBy: { createdAt: 'asc' },
      take: 8,
      select: {
        id: true,
        name: true,
        frequency: true,
        targetPerWeek: true,
        completions: { where: { completedAt: { gte: dayStart, lt: dayEnd } }, select: { id: true } },
      },
    }),
    prisma.calendarEvent.findMany({
      where: { userId, startsAt: { gte: dayStart, lt: dayEnd } },
      orderBy: { startsAt: 'asc' },
      take: 6,
      select: { id: true, title: true, description: true, startsAt: true, endsAt: true },
    }),
    prisma.financialTransaction.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 5,
      select: { id: true, type: true, amountCents: true, description: true, createdAt: true },
    }),
    prisma.workout.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 4,
      select: { id: true, name: true, durationMinutes: true, createdAt: true },
    }),
    prisma.meal.findMany({
      where: { userId }, orderBy: { createdAt: 'desc' }, take: 4,
      select: { id: true, name: true, createdAt: true, items: { select: { calories: true } } },
    }),
    prisma.task.findMany({
      where: { userId, status: 'completed', completedAt: { not: null } }, orderBy: { completedAt: 'desc' }, take: 4,
      select: { id: true, title: true, completedAt: true },
    }),
    prisma.habitCompletion.findMany({
      where: { habit: { userId } }, orderBy: { completedAt: 'desc' }, take: 4,
      select: { id: true, completedAt: true, habit: { select: { name: true } } },
    }),
    prisma.financialTransaction.findMany({
      where: { userId, occurredAt: { gte: thirtyDaysAgo, lte: now } },
      select: { type: true, amountCents: true },
    }),
    prisma.workout.findFirst({
      where: { userId }, orderBy: { performedAt: 'desc' },
      select: { id: true, name: true, durationMinutes: true, performedAt: true, exercises: { select: { id: true } } },
    }),
    prisma.goal.findMany({
      where: { userId, status: 'active' }, orderBy: [{ targetDate: 'asc' }, { createdAt: 'desc' }], take: 4,
      select: { id: true, title: true, progress: true, targetDate: true },
    }),
    prisma.calendarEvent.findMany({
      where: { userId, startsAt: { gte: now, lte: upcomingLimit } }, orderBy: { startsAt: 'asc' }, take: 5,
      select: { id: true, title: true, startsAt: true },
    }),
  ])

  const balanceCents = transactions.reduce((total, transaction) => (
    transaction.type === 'income' ? total + transaction.amountCents : total - transaction.amountCents
  ), 0)

  const finance30 = finance30Transactions.reduce((summary, transaction) => {
    if (transaction.type === 'income') summary.incomeCents += transaction.amountCents
    else summary.expenseCents += transaction.amountCents
    summary.count += 1
    return summary
  }, { incomeCents: 0, expenseCents: 0, count: 0 })

  const lifeLinksCount = await prisma.lifeLink.count({where:{userId}})
  const insights = await buildInsights(userId)
  const attentionInsights = insights.filter((item) => item.severity === 'warning').slice(0, 3)
  const overdueTasks = await prisma.task.count({ where: { userId, status: { not: 'completed' }, dueAt: { lt: now } } })
  const attentionScore = todayTasks.length * 2 + todayEvents.length * 2 + todayHabits.filter((habit) => habit.completions.length === 0).length + overdueTasks * 3 + attentionInsights.length * 3
  const focusLevel = focusLevelFromScore(attentionScore)
  const primaryFocus = overdueTasks > 0
    ? { title: `${overdueTasks} tarefa(s) atrasada(s)`, description: 'Comece reduzindo o que já passou do prazo.', path: '/tasks', kind: 'tasks' }
    : todayTasks.length > 0
      ? { title: todayTasks[0]!.title, description: 'Esta é uma das tarefas mais relevantes do seu dia.', path: '/tasks', kind: 'tasks' }
      : todayEvents.length > 0
        ? { title: todayEvents[0]!.title, description: 'Seu próximo compromisso de hoje.', path: '/calendar', kind: 'event' }
        : attentionInsights.length > 0
          ? { title: attentionInsights[0]!.title, description: attentionInsights[0]!.message, path: attentionInsights[0]!.path, kind: 'insight' }
          : { title: 'Dia sob controle', description: 'Não encontramos nenhuma prioridade crítica agora.', path: '/insights', kind: 'clear' }

  const recentActivity: ActivityItem[] = [
    ...recentTransactions.map((item) => ({
      id: item.id,
      type: 'finance' as const,
      title: item.description,
      description: `${item.type === 'income' ? 'Receita' : 'Despesa'} de R$ ${(item.amountCents / 100).toFixed(2).replace('.', ',')}`,
      occurredAt: item.createdAt,
      href: '/finance',
    })),
    ...recentWorkouts.map((item) => ({
      id: item.id,
      type: 'workout' as const,
      title: item.name,
      description: item.durationMinutes ? `Treino de ${item.durationMinutes} min` : 'Treino registrado',
      occurredAt: item.createdAt,
      href: '/workouts',
    })),
    ...recentMeals.map((item) => ({
      id: item.id,
      type: 'nutrition' as const,
      title: item.name,
      description: `${item.items.reduce((sum, food) => sum + food.calories, 0)} kcal registradas`,
      occurredAt: item.createdAt,
      href: '/nutrition',
    })),
    ...recentCompletedTasks.filter((item) => item.completedAt).map((item) => ({
      id: item.id,
      type: 'task' as const,
      title: item.title,
      description: 'Tarefa concluída',
      occurredAt: item.completedAt!,
      href: '/tasks',
    })),
    ...recentHabitCompletions.map((item) => ({
      id: item.id,
      type: 'habit' as const,
      title: item.habit.name,
      description: 'Hábito concluído',
      occurredAt: item.completedAt,
      href: '/habits',
    })),
  ].sort((a, b) => b.occurredAt.getTime() - a.occurredAt.getTime()).slice(0, 8)

  return res.json({
    summary: {
      balance: balanceCents / 100,
      workouts: workoutsCount,
      habitsCompleted: habitsCompletedToday,
      pendingTasks,
      goals: activeGoalsCount,
      events: futureEventsCount,
    },
    today: {
      tasks: todayTasks,
      habits: todayHabits.map(({ completions, ...habit }) => ({ ...habit, completed: completions.length > 0 })),
      events: todayEvents,
    },
    finance30: {
      income: finance30.incomeCents / 100,
      expenses: finance30.expenseCents / 100,
      net: (finance30.incomeCents - finance30.expenseCents) / 100,
      count: finance30.count,
    },
    latestWorkout,
    activeGoals,
    upcomingEvents,
    recentActivity,
    intelligence: {
      focusLevel,
      attentionScore,
      overdueTasks,
      pendingHabits: todayHabits.filter((habit) => habit.completions.length === 0).length,
      primaryFocus,
      insights: attentionInsights,
      connections: lifeLinksCount,
    },
  })
}
