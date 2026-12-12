import { z } from 'zod'
import { currentPasswordSchema, newPasswordSchema } from './password.validators.js'

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter ao menos 2 caracteres').max(80),
  email: z.string().trim().toLowerCase().email('E-mail inválido').max(254),
  password: newPasswordSchema,
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('E-mail inválido').max(254),
  password: currentPasswordSchema,
})
