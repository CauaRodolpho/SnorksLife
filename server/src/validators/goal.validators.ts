import { z } from 'zod'

export const goalStatusSchema = z.enum(['active', 'completed', 'paused'])

export const goalInputSchema = z.object({
  title: z.string().trim().min(2, 'Informe um título com pelo menos 2 caracteres.').max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  progress: z.coerce.number().int().min(0).max(100),
  status: goalStatusSchema,
  targetDate: z.string().datetime().optional().nullable(),
})

export const goalProgressSchema = z.object({
  progress: z.coerce.number().int().min(0).max(100),
})
