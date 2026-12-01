import { z } from 'zod'

export const calendarEventInputSchema = z.object({
  title: z.string().trim().min(2, 'Informe um título com pelo menos 2 caracteres.').max(120),
  description: z.string().trim().max(500).optional().default(''),
  startsAt: z.string().datetime({ message: 'Data inicial inválida.' }),
  endsAt: z.string().datetime({ message: 'Data final inválida.' }).optional().nullable(),
}).superRefine((data, ctx) => {
  if (data.endsAt && new Date(data.endsAt) < new Date(data.startsAt)) {
    ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'O término não pode acontecer antes do início.' })
  }
})

export const calendarRangeSchema = z.object({
  from: z.string().datetime({ message: 'Data inicial inválida.' }),
  to: z.string().datetime({ message: 'Data final inválida.' }),
}).refine((data) => new Date(data.to) >= new Date(data.from), {
  message: 'Intervalo de calendário inválido.',
})
