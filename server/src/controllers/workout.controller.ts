import { recordActivity } from '../intelligence/rules/service.js'
import { workoutCounts } from '../intelligence/rules/engine.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { workoutIdSchema, workoutInputSchema } from '../validators/workout.validators.js'

const includeWorkout = { exercises: { orderBy: { order: 'asc' as const }, include: { sets: { orderBy: { setNumber: 'asc' as const } } } } }

export async function listWorkouts(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const workouts = await prisma.workout.findMany({ where: { userId }, include: includeWorkout, orderBy: [{ performedAt: 'desc' }, { createdAt: 'desc' }] })
  return res.json({ workouts })
}

export async function createWorkout(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = workoutInputSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const input = parsed.data
  const workout = await prisma.$transaction(async tx=>{
    const created = await tx.workout.create({
    data: {
      userId, name: input.name, durationMinutes: input.durationMinutes ?? null, performedAt: input.performedAt, notes: input.notes || null,
      exercises: { create: input.exercises.map((exercise, index) => ({
        name: exercise.name, notes: exercise.notes || null, order: index,
        sets: { create: exercise.sets.map((set, setIndex) => ({ setNumber: setIndex + 1, reps: set.reps ?? null, weightKg: set.weightKg ?? null, completed: set.completed })) },
      })) },
    }, include: includeWorkout,
  })
    await recordActivity(tx,userId,'workout:'+created.id,workoutCounts(input.exercises))
    return created
  })
  return res.status(201).json({ workout })
}

export async function updateWorkout(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const params = workoutIdSchema.safeParse(req.params)
  const parsed = workoutInputSchema.safeParse(req.body)
  if (!params.success || !parsed.success) return res.status(400).json({ message: parsed.success ? 'Treino inválido.' : parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const existing = await prisma.workout.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Treino não encontrado.' })
  const input = parsed.data
  const workout = await prisma.$transaction(async (tx) => {
    await tx.exercise.deleteMany({ where: { workoutId: existing.id } })
    return tx.workout.update({ where: { id: existing.id }, data: {
      name: input.name, durationMinutes: input.durationMinutes ?? null, performedAt: input.performedAt, notes: input.notes || null,
      exercises: { create: input.exercises.map((exercise, index) => ({
        name: exercise.name, notes: exercise.notes || null, order: index,
        sets: { create: exercise.sets.map((set, setIndex) => ({ setNumber: setIndex + 1, reps: set.reps ?? null, weightKg: set.weightKg ?? null, completed: set.completed })) },
      })) },
    }, include: includeWorkout })
  })
  return res.json({ workout })
}

export async function deleteWorkout(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const params = workoutIdSchema.safeParse(req.params)
  if (!params.success) return res.status(400).json({ message: 'Treino inválido.' })
  const existing = await prisma.workout.findFirst({ where: { id: params.data.id, userId } })
  if (!existing) return res.status(404).json({ message: 'Treino não encontrado.' })
  await prisma.workout.delete({ where: { id: existing.id } })
  return res.status(204).send()
}

export async function getWorkoutSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const workouts = await prisma.workout.findMany({ where: { userId }, include: { exercises: { include: { sets: true } } }, orderBy: { performedAt: 'asc' } })
  let durationMinutes = 0, exerciseCount = 0, setCount = 0, volumeKg = 0
  const weekly = new Map<string, number>()
  for (const workout of workouts) {
    durationMinutes += workout.durationMinutes ?? 0
    exerciseCount += workout.exercises.filter(exercise=>exercise.sets.some(set=>set.completed)).length
    for (const exercise of workout.exercises) for (const set of exercise.sets) {
      if (!set.completed) continue
      setCount += 1
      volumeKg += (set.weightKg ?? 0) * (set.reps ?? 0)
    }
    const date = new Date(workout.performedAt)
    const day = (date.getDay() + 6) % 7
    const monday = new Date(date); monday.setDate(date.getDate() - day); monday.setHours(0,0,0,0)
    const key = monday.toISOString().slice(0,10)
    weekly.set(key, (weekly.get(key) ?? 0) + 1)
  }
  const weeks: { week: string; workouts: number }[] = []
  const now = new Date()
  for (let i=5;i>=0;i--) {
    const d = new Date(now); d.setDate(now.getDate() - ((now.getDay()+6)%7) - i*7); d.setHours(0,0,0,0)
    const key=d.toISOString().slice(0,10); weeks.push({ week:key, workouts:weekly.get(key) ?? 0 })
  }
  return res.json({ workoutCount: workouts.length, durationMinutes, exerciseCount, setCount, volumeKg, weekly: weeks })
}
