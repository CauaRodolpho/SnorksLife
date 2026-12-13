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
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) return res.status(503).json({ message: 'Cadastro por e-mail indisponível no momento. Entre com um provedor disponível ou tente mais tarde.' })

  try {
    const user = await createUser(parsed.data)
    try { await sendVerification(user.id, user.email) }
    catch { return res.status(202).json({ verificationRequired: true, message: 'Conta pendente, mas o e-mail não pôde ser enviado. Solicite outro link na tela de login.' }) }
    return res.status(202).json({ verificationRequired: true, message: 'Enviamos um link para confirmar seu e-mail. Ao validar o link, seu painel será aberto. Confira também o spam.' })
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
  if (!authenticated.emailVerifiedAt) return res.status(403).json({ message: 'Confirme seu e-mail antes de entrar. Use “Enviar link de confirmação” abaixo.' })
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
