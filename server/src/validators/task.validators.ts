import { z } from 'zod'

export const taskInputSchema = z.object({
  title: z.string().trim().min(1, 'Informe o título da tarefa.').max(120, 'O título deve ter no máximo 120 caracteres.'),
  description: z.string().trim().max(1000, 'A descrição deve ter no máximo 1000 caracteres.').optional().nullable(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  status: z.enum(['pending', 'in_progress', 'completed']).default('pending'),
  dueAt: z.string().datetime().optional().nullable(),
})

export const taskStatusSchema = z.object({
  status: z.enum(['pending', 'in_progress', 'completed']),
})
