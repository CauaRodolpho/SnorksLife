import type { Request, Response } from 'express'
import { z } from 'zod'
import { env } from '../config/env.js'
import { requestEmailLogin, verifyEmailLogin } from '../services/email-login.service.js'
import { passwordSessionVersion, sessionCookieOptions, signSession } from '../utils/jwt.js'
const emailSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254) })
const codeSchema = emailSchema.extend({ code: z.string().regex(/^\d{6}$/) })

export async function requestLoginCode(req: Request, res: Response) {
  if (!env.EMAIL_CODE_LOGIN_ENABLED) return res.status(503).json({ message: 'Login por código ainda indisponível.' })
  const parsed = emailSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Informe um e-mail válido.' })
  await requestEmailLogin(parsed.data.email)
  return res.status(202).json({ message: 'Se este e-mail tiver uma conta, enviaremos um código. Confira também o spam. Aguarde um minuto antes de pedir outro.' })
}
export async function confirmLoginCode(req: Request, res: Response) {
  if (!env.EMAIL_CODE_LOGIN_ENABLED) return res.status(503).json({ message: 'Login por código ainda indisponível.' })
  const parsed = codeSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Informe o e-mail e o código de seis dígitos.' })
  const user = await verifyEmailLogin(parsed.data.email, parsed.data.code)
  if (!user) return res.status(400).json({ message: 'Código inválido, expirado ou limite de tentativas atingido. Solicite outro código.' })
  const { passwordHash, ...publicUser } = user
  res.cookie('lifetracker_session', signSession({ sub: user.id, email: user.email, version: passwordSessionVersion(passwordHash) }), sessionCookieOptions)
  return res.json({ user: publicUser })
}
