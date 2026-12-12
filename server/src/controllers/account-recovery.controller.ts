import type { Request, Response } from 'express'
import { z } from 'zod'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { issueRecoveryCode, recoverAccount } from '../services/account-recovery.service.js'
import { currentPasswordSchema, newPasswordSchema } from '../validators/password.validators.js'

const issueSchema = z.object({ currentPassword: currentPasswordSchema })
const recoverSchema = z.object({ email: z.string().trim().email().max(254), code: z.string().trim().min(40).max(100), newPassword: newPasswordSchema })

export async function generateRecoveryCode(req: AuthenticatedRequest, res: Response) {
  const parsed = issueSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Informe sua senha atual.' })
  const code = await issueRecoveryCode(req.userId, parsed.data.currentPassword)
  if (!code) return res.status(400).json({ message: 'Não foi possível confirmar a senha atual.' })
  return res.json({ code })
}

export async function recoverPassword(req: Request, res: Response) {
  const parsed = recoverSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Informe e-mail válido, código de recuperação e nova senha com 8 a 72 caracteres.' })
  const ok = await recoverAccount(parsed.data.email, parsed.data.code, parsed.data.newPassword)
  if (!ok) return res.status(400).json({ message: 'E-mail ou código inválido, expirado por uso ou substituído. Confira os dados.' })
  return res.status(204).send()
}
