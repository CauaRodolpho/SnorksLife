import { z } from 'zod'

const setSchema = z.object({
  reps: z.coerce.number().int().min(0).max(1000).nullable().optional(),
  weightKg: z.coerce.number().min(0).max(2000).nullable().optional(),
  completed: z.boolean().default(true),
})

const exerciseSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome do exercício.').max(100),
  notes: z.string().trim().max(300).nullable().optional(),
  sets: z.array(setSchema).min(1, 'Adicione pelo menos uma série.').max(30),
})

export const workoutInputSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome do treino.').max(100),
  durationMinutes: z.coerce.number().int().min(0).max(1440).nullable().optional(),
  performedAt: z.coerce.date(),
  notes: z.string().trim().max(500).nullable().optional(),
  exercises: z.array(exerciseSchema).min(1, 'Adicione pelo menos um exercício.').max(50),
})

export const workoutIdSchema = z.object({ id: z.string().min(1) })
