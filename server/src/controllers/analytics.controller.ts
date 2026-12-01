import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'

const startOfDay = (value = new Date()) => new Date(value.getFullYear(), value.getMonth(), value.getDate())
const addDays = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
const dayKey = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`

function expectedHabitCompletions(frequency: string, targetPerWeek: number, from: Date, days: number) {
  if (frequency === 'daily') return days
  if (frequency === 'weekdays') {
    let expected = 0
    for (let i = 0; i < days; i += 1) {
      const date = addDays(from, i)
      if (date.getDay() !== 0 && date.getDay() !== 6) expected += 1
    }
    return expected
  }
  return Math.ceil(days / 7) * targetPerWeek
}

export async function getAnalyticsOverview(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const today = startOfDay()
  const last30Start = addDays(today, -29)
  const trendStart = addDays(today, -41)
  const tomorrow = addDays(today, 1)

  const [
    allTransactions,
    transactions30d,
    workouts30d,
    meals30d,
    water30d,
    habits,
    tasks,
    goals,
  ] = await Promise.all([
    prisma.financialTransaction.findMany({ where: { userId }, select: { type: true, amountCents: true } }),
    prisma.financialTransaction.findMany({ where: { userId, occurredAt: { gte: trendStart, lt: tomorrow } }, select: { type: true, amountCents: true, occurredAt: true } }),
    prisma.workout.findMany({ where: { userId, performedAt: { gte: trendStart, lt: tomorrow } }, include: { exercises: { include: { sets: true } } } }),
    prisma.meal.findMany({ where: { userId, consumedAt: { gte: last30Start, lt: tomorrow } }, include: { items: true } }),
    prisma.waterIntake.findMany({ where: { userId, consumedAt: { gte: last30Start, lt: tomorrow } }, select: { amountMl: true, consumedAt: true } }),
    prisma.habit.findMany({ where: { userId, isActive: true }, include: { completions: { where: { completedAt: { gte: trendStart, lt: tomorrow } } } } }),
    prisma.task.findMany({ where: { userId }, select: { status: true, dueAt: true, completedAt: true } }),
    prisma.goal.findMany({ where: { userId }, select: { status: true, progress: true, completedAt: true, targetDate: true } }),
  ])

  const balanceCents = allTransactions.reduce((sum, item) => item.type === 'income' ? sum + item.amountCents : sum - item.amountCents, 0)
  const transactionsIn30d = transactions30d.filter(item => item.occurredAt >= last30Start)
  const workoutsIn30d = workouts30d.filter(item => item.performedAt >= last30Start)
  const income30dCents = transactionsIn30d.filter(item => item.type === 'income').reduce((sum, item) => sum + item.amountCents, 0)
  const expense30dCents = transactionsIn30d.filter(item => item.type === 'expense').reduce((sum, item) => sum + item.amountCents, 0)

  const workoutMinutes30d = workoutsIn30d.reduce((sum, workout) => sum + (workout.durationMinutes ?? 0), 0)
  const workoutVolume30d = workoutsIn30d.reduce((sum, workout) => sum + workout.exercises.reduce((exerciseSum, exercise) => exerciseSum + exercise.sets.reduce((setSum, set) => setSum + ((set.weightKg ?? 0) * (set.reps ?? 0)), 0), 0), 0)

  const nutritionDays = new Set(meals30d.map(meal => dayKey(meal.consumedAt)))
  const nutritionTotals = meals30d.flatMap(meal => meal.items).reduce((acc, item) => ({
    calories: acc.calories + item.calories,
    protein: acc.protein + item.proteinGrams,
    carbs: acc.carbs + item.carbGrams,
    fat: acc.fat + item.fatGrams,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 })
  const waterMl30d = water30d.reduce((sum, item) => sum + item.amountMl, 0)

  const completedHabitCount = habits.reduce((sum, habit) => sum + habit.completions.filter(item => item.completedAt >= last30Start).length, 0)
  const expectedHabitCount = habits.reduce((sum, habit) => sum + expectedHabitCompletions(habit.frequency, habit.targetPerWeek, last30Start, 30), 0)
  const habitConsistency30d = expectedHabitCount === 0 ? 0 : Math.min(100, Math.round((completedHabitCount / expectedHabitCount) * 100))

  const tasksCompleted30d = tasks.filter(task => task.completedAt && task.completedAt >= last30Start && task.completedAt < tomorrow).length
  const openTasks = tasks.filter(task => task.status !== 'completed').length
  const overdueTasks = tasks.filter(task => task.status !== 'completed' && task.dueAt && task.dueAt < today).length

  const activeGoals = goals.filter(goal => goal.status === 'active')
  const goalsCompleted30d = goals.filter(goal => goal.completedAt && goal.completedAt >= last30Start && goal.completedAt < tomorrow).length
  const averageGoalProgress = activeGoals.length ? Math.round(activeGoals.reduce((sum, goal) => sum + goal.progress, 0) / activeGoals.length) : 0

  const weeks = Array.from({ length: 6 }, (_, index) => {
    const from = addDays(today, -(5 - index) * 7 - 6)
    const to = addDays(from, 7)
    const label = `${String(from.getDate()).padStart(2, '0')}/${String(from.getMonth() + 1).padStart(2, '0')}`
    const weekTransactions = transactions30d.filter(item => item.occurredAt >= from && item.occurredAt < to)
    const netCents = weekTransactions.reduce((sum, item) => item.type === 'income' ? sum + item.amountCents : sum - item.amountCents, 0)
    return {
      label,
      from: dayKey(from),
      net: netCents / 100,
      workouts: workouts30d.filter(item => item.performedAt >= from && item.performedAt < to).length,
      habitCompletions: habits.reduce((sum, habit) => sum + habit.completions.filter(item => item.completedAt >= from && item.completedAt < to).length, 0),
      tasksCompleted: tasks.filter(item => item.completedAt && item.completedAt >= from && item.completedAt < to).length,
    }
  })

  return res.json({
    periodDays: 30,
    generatedAt: new Date(),
    finance: {
      balance: balanceCents / 100,
      income30d: income30dCents / 100,
      expense30d: expense30dCents / 100,
      net30d: (income30dCents - expense30dCents) / 100,
      transactions30d: transactionsIn30d.length,
    },
    workouts: {
      total30d: workoutsIn30d.length,
      minutes30d: workoutMinutes30d,
      volumeKg30d: Math.round(workoutVolume30d * 10) / 10,
      activeDays30d: new Set(workoutsIn30d.map(workout => dayKey(workout.performedAt))).size,
    },
    nutrition: {
      trackedDays30d: nutritionDays.size,
      meals30d: meals30d.length,
      averageCaloriesTrackedDay: nutritionDays.size ? Math.round(nutritionTotals.calories / nutritionDays.size) : 0,
      proteinGrams30d: Math.round(nutritionTotals.protein * 10) / 10,
      waterMl30d,
    },
    habits: {
      active: habits.length,
      completions30d: completedHabitCount,
      consistency30d: habitConsistency30d,
    },
    tasks: {
      open: openTasks,
      completed30d: tasksCompleted30d,
      overdue: overdueTasks,
    },
    goals: {
      active: activeGoals.length,
      completed30d: goalsCompleted30d,
      averageProgress: averageGoalProgress,
    },
    weekly: weeks,
  })
}
