import type { Request, Response } from 'express'
import { z } from 'zod'
import { env } from '../config/env.js'
import { authenticateUser } from '../services/auth.service.js'
import { confirmEmail, sendVerification } from '../services/email-verification.service.js'
import { loginSchema } from '../validators/auth.validators.js'
import { passwordSessionVersion, sessionCookieOptions, signSession } from '../utils/jwt.js'

export async function requestVerification(req: Request, res: Response) {
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) return res.status(503).json({ message: 'Confirmação por e-mail ainda indisponível.' })
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Informe seu e-mail e senha.' })
  const user = await authenticateUser(parsed.data)
  if (user && !user.emailVerifiedAt) {
    try { await sendVerification(user.id, user.email) }
    catch { return res.status(503).json({ message: 'Não foi possível enviar o e-mail agora. Tente novamente mais tarde.' }) }
  }
  return res.status(202).json({ message: 'Se os dados estiverem corretos e houver confirmação pendente, enviaremos um link. Confira sua caixa de entrada e spam.' })
}

export async function verifyEmail(req: Request, res: Response) {
  const parsed = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).safeParse(req.body)
  const confirmed = parsed.success ? await confirmEmail(parsed.data.token) : null
  if (!confirmed) return res.status(400).json({ message: 'Link inválido, expirado ou já utilizado. Solicite outro na tela de login.' })
  const { passwordHash, ...user } = confirmed
  res.cookie('lifetracker_session', signSession({ sub: user.id, email: user.email, version: passwordSessionVersion(passwordHash) }), sessionCookieOptions)
  return res.json({ user })
}
