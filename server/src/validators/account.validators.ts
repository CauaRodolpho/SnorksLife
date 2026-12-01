import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Informe um nome válido.').max(80),
  email: z.string().trim().email('Informe um e-mail válido.').max(160),
})

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Informe sua senha atual.'),
  newPassword: z.string().min(8, 'A nova senha precisa ter pelo menos 8 caracteres.').max(72),
})

export const settingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  language: z.enum(['pt-BR']),
  timezone: z.string().trim().min(1).max(100),
  notifications: z.boolean(),
  habitReminders: z.boolean(),
  taskReminders: z.boolean(),
  goalReminders: z.boolean(),
  nutritionReminders: z.boolean(),
  workoutReminders: z.boolean(),
  weeklySummary: z.boolean(),
})
