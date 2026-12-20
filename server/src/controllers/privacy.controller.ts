import bcrypt from 'bcryptjs'
import type { Response } from 'express'
import { z } from 'zod'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'

const deletionSchema = z.object({
  password: z.string().min(1),
  confirmation: z.literal('EXCLUIR'),
})

function csvEscape(value: unknown) {
  if (value == null) return ''
  const raw = value instanceof Date ? value.toISOString() : String(value)
  const text = typeof value === 'string' && /^[\s]*[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function toCsv(rows: Record<string, unknown>[]) {
  if (rows.length === 0) return ''
  const headers = [...new Set(rows.flatMap((row) => Object.keys(row)))]
  return [
    headers.map(csvEscape).join(','),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(',')),
  ].join('\n')
}

export async function exportUserData(req: AuthenticatedRequest, res: Response) {
  const userId = req.userId
  const format = String(req.query.format ?? 'json').toLowerCase()
  const moduleName = String(req.query.module ?? '').toLowerCase()

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
      settings: true,
      nutritionGoal: true,
      financialTransactions: { orderBy: { occurredAt: 'asc' } },
      workouts: { orderBy: { performedAt: 'asc' }, include: { exercises: { orderBy: { order: 'asc' }, include: { sets: { orderBy: { setNumber: 'asc' } } } } } },
      meals: { orderBy: { consumedAt: 'asc' }, include: { items: true } },
      waterIntakes: { orderBy: { consumedAt: 'asc' } },
      habits: { orderBy: { createdAt: 'asc' }, include: { completions: { orderBy: { completedAt: 'asc' } } } },
      tasks: { orderBy: { createdAt: 'asc' } },
      goals: { orderBy: { createdAt: 'asc' } },
      calendarEvents: { orderBy: { startsAt: 'asc' } },
      notificationsLog: { orderBy: { createdAt: 'asc' } },
      assistantMessages: { orderBy: { createdAt: 'asc' } },
      assistantActionProposals: { orderBy: { createdAt: 'asc' } },
      automations: { orderBy: { createdAt: 'asc' } },
      workoutDraft: true,
      fitnessCatalogEntries:true,
      cardioEntries:true,
      workoutPlans: { orderBy: { createdAt: 'asc' } },
      bodyWeightEntries: { orderBy: { createdAt: 'asc' } },
      activityRules:true,activityRewards:true,
      readingRules: true,
      readingPageLogs: true,
      libraryBooks: { orderBy: { createdAt: 'asc' } },
      financeBudgets: { orderBy: { createdAt: 'asc' } },
      recurringPlans: { orderBy: { createdAt: 'asc' } },
      recurringPostings: { orderBy: { createdAt: 'asc' } },
      savingsGoals: { orderBy: { createdAt: 'asc' } },
      focusSessions: { orderBy: { createdAt: 'asc' } },
      lifeLinks: { orderBy: { createdAt: 'asc' } },
    },
  })

  if (!user) return res.status(404).json({ message: 'Usuário não encontrado.' })

  if (format === 'json') {
    const payload = {
      exportVersion: 1,
      exportedAt: new Date().toISOString(),
      account: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      settings: user.settings,
      finance: user.financialTransactions,
      workouts: user.workouts,
      nutrition: {
        goal: user.nutritionGoal,
        meals: user.meals,
        waterIntakes: user.waterIntakes,
      },
      habits: user.habits,
      tasks: user.tasks,
      goals: user.goals,
      calendar: user.calendarEvents,
      notifications: user.notificationsLog,
      assistantHistory: user.assistantMessages,
      assistantActionProposals: user.assistantActionProposals,
      automations: user.automations,
      lifeLinks: user.lifeLinks,
      workoutPlans: user.workoutPlans,
      workoutDraft: user.workoutDraft,
      fitnessCatalogEntries:user.fitnessCatalogEntries,
      cardioEntries:user.cardioEntries,
      bodyWeightEntries: user.bodyWeightEntries,
      libraryBooks: user.libraryBooks,
      activityRules:user.activityRules,activityRewards:user.activityRewards.map(r=>({...r,cents:r.cents.toString()})),
      readingRules: user.readingRules,
      readingPageLogs: user.readingPageLogs,
      financeBudgets: user.financeBudgets,
      recurringPlans: user.recurringPlans,
      recurringPostings: user.recurringPostings,
      savingsGoals: user.savingsGoals,
      focusSessions: user.focusSessions,
    }

    res.setHeader('Content-Disposition', `attachment; filename="snorkslife-export-${new Date().toISOString().slice(0, 10)}.json"`)
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    return res.send(JSON.stringify(payload, null, 2))
  }

  if (format !== 'csv') return res.status(400).json({ message: 'Formato de exportação inválido.' })

  let rows: Record<string, unknown>[] = []
  switch (moduleName) {
    case 'finance':
      rows = user.financialTransactions.map((item) => ({
        id: item.id, type: item.type, amountCents: item.amountCents, description: item.description,
        category: item.category, occurredAt: item.occurredAt, notes: item.notes, createdAt: item.createdAt,
      }))
      break
    case 'workouts':
      rows = user.workouts.flatMap((workout) =>
        workout.exercises.flatMap((exercise) =>
          exercise.sets.length
            ? exercise.sets.map((set) => ({
                workout: workout.name, performedAt: workout.performedAt, durationMinutes: workout.durationMinutes,
                exercise: exercise.name, setNumber: set.setNumber, reps: set.reps, weightKg: set.weightKg, completed: set.completed,
              }))
            : [{ workout: workout.name, performedAt: workout.performedAt, durationMinutes: workout.durationMinutes, exercise: exercise.name }]
        )
      )
      break
    case 'nutrition':
      rows = user.meals.flatMap((meal) => meal.items.map((item) => ({
        meal: meal.name, consumedAt: meal.consumedAt, food: item.name, quantity: item.quantity, unit: item.unit,
        calories: item.calories, proteinGrams: item.proteinGrams, carbGrams: item.carbGrams, fatGrams: item.fatGrams,
      })))
      break
    case 'habits':
      rows = user.habits.flatMap<Record<string, unknown>>((habit) =>
        habit.completions.length
          ? habit.completions.map((completion) => ({ habit: habit.name, frequency: habit.frequency, targetPerWeek: habit.targetPerWeek, completedAt: completion.completedAt }))
          : [{ habit: habit.name, frequency: habit.frequency, targetPerWeek: habit.targetPerWeek, completedAt: null }]
      )
      break
    case 'tasks':
      rows = user.tasks.map((item) => ({ title: item.title, description: item.description, priority: item.priority, status: item.status, dueAt: item.dueAt, completedAt: item.completedAt, createdAt: item.createdAt }))
      break
    case 'goals':
      rows = user.goals.map((item) => ({ title: item.title, description: item.description, progress: item.progress, status: item.status, targetDate: item.targetDate, completedAt: item.completedAt, createdAt: item.createdAt }))
      break
    case 'calendar':
      rows = user.calendarEvents.map((item) => ({ title: item.title, description: item.description, startsAt: item.startsAt, endsAt: item.endsAt, createdAt: item.createdAt }))
      break
    default:
      return res.status(400).json({ message: 'Módulo CSV inválido.' })
  }

  res.setHeader('Content-Disposition', `attachment; filename="snorkslife-${moduleName}-${new Date().toISOString().slice(0, 10)}.csv"`)
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  return res.send('\uFEFF' + toCsv(rows))
}

export async function deleteAccount(req: AuthenticatedRequest, res: Response) {
  const parsed = deletionSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Digite sua senha e a confirmação EXCLUIR.' })

  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, passwordHash: true },
  })
  if (!user) return res.status(404).json({ message: 'Usuário não encontrado.' })

  const passwordOk = await bcrypt.compare(parsed.data.password, user.passwordHash)
  if (!passwordOk) return res.status(400).json({ message: 'Senha atual incorreta.' })

  await prisma.user.delete({ where: { id: user.id } })

  res.clearCookie('lifetracker_session', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax',
    path: '/',
  })
  return res.status(204).send()
}

