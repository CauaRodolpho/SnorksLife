import { z } from 'zod'

// bcrypt uses at most 72 UTF-8 bytes, not 72 JavaScript characters.
export const newPasswordSchema = z.string().min(8, 'Senha deve ter ao menos 8 caracteres').max(72)
  .refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Senha deve ter no máximo 72 bytes UTF-8.')
export const currentPasswordSchema = z.string().min(1, 'Informe sua senha').max(1024)
