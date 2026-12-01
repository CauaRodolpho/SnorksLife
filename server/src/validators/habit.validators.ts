import { z } from 'zod'

export const habitInputSchema = z.object({
  name: z.string().trim().min(2, 'Informe um nome com pelo menos 2 caracteres.').max(80),
  description: z.string().trim().max(240).optional().nullable(),
  frequency: z.enum(['daily', 'weekdays', 'weekly']),
  targetPerWeek: z.coerce.number().int().min(1).max(7).default(7),
  isActive: z.boolean().default(true),
})

export const toggleHabitSchema = z.object({
  date: z.string().datetime().optional(),
})
