import { z } from 'zod'

export const transactionInputSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.coerce.number().positive('O valor deve ser maior que zero.').max(21_474_836.47, 'Valor acima do limite permitido.'),
  description: z.string().trim().min(2, 'Informe uma descrição.').max(120),
  category: z.string().trim().max(60).optional().nullable(),
  occurredAt: z.coerce.date(),
  notes: z.string().trim().max(500).optional().nullable(),
})

export const transactionIdSchema = z.object({ id: z.string().min(1) })
