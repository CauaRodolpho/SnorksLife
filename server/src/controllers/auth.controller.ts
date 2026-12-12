import type { Request, Response } from 'express'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { authenticateUser, createUser } from '../services/auth.service.js'
import { signSession, sessionCookieOptions as cookieOptions } from '../utils/jwt.js'
import { loginSchema, registerSchema } from '../validators/auth.validators.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { sendVerification } from '../services/email-verification.service.js'

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  try {
    const { sessionVersion, ...user } = await createUser(parsed.data)
    if (env.EMAIL_VERIFICATION_REQUIRED) {
      try { await sendVerification(user.id, user.email) }
      catch { return res.status(202).json({ verificationRequired: true, message: 'Conta criada, mas o e-mail não pôde ser enviado. Solicite outro link na tela de login.' }) }
      return res.status(202).json({ verificationRequired: true, message: 'Confirme seu e-mail pelo link enviado antes de entrar. Confira também o spam.' })
    }
    res.cookie('lifetracker_session', signSession({ sub: user.id, email: user.email, version: sessionVersion }), cookieOptions)
    return res.status(201).json({ user })
  } catch (error) {
    if (error instanceof Error && error.message === 'EMAIL_IN_USE') return res.status(409).json({ message: 'Este e-mail já está cadastrado.' })
    throw error
  }
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const authenticated = await authenticateUser(parsed.data)
  if (!authenticated) return res.status(401).json({ message: 'E-mail ou senha incorretos.' })
  if (env.EMAIL_VERIFICATION_REQUIRED && !authenticated.emailVerifiedAt) return res.status(403).json({ message: 'Confirme seu e-mail antes de entrar. Use “Enviar link de confirmação” abaixo.' })
  const { sessionVersion, ...user } = authenticated

  res.cookie('lifetracker_session', signSession({ sub: user.id, email: user.email, version: sessionVersion }), cookieOptions)
  return res.json({ user })
}

export function logout(_req: Request, res: Response) {
  res.clearCookie('lifetracker_session', { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: env.NODE_ENV === 'production' ? 'strict' : 'lax', path: '/' })
  return res.status(204).send()
}

export async function me(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, name: true, email: true, createdAt: true } })
  if (!user) return res.status(401).json({ message: 'Usuário não encontrado.' })
  return res.json({ user })
}
