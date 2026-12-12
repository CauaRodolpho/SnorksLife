import type { NextFunction, Request, Response, RequestHandler } from 'express'
import { verifySession, passwordSessionVersion } from '../utils/jwt.js'
import { prisma } from '../config/prisma.js'
import { env } from '../config/env.js'

export interface AuthenticatedRequest extends Request {
  userId: string
  userEmail: string
}

export function authenticatedHandler(handler: (req: AuthenticatedRequest, res: Response) => unknown): RequestHandler {
  return (req, res, next) => {
    const authenticated = req as Partial<AuthenticatedRequest>
    if (typeof authenticated.userId !== 'string') {
      return res.status(401).json({ message: 'Não autenticado.' })
    }
    return Promise.resolve().then(() => handler(req as AuthenticatedRequest, res)).catch(next)
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.lifetracker_session as string | undefined
  if (!token) return res.status(401).json({ message: 'Não autenticado.' })

  let payload
  try {
    payload = verifySession(token)
  } catch {
    return res.status(401).json({ message: 'Sessão inválida ou expirada.' })
  }
  try {
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { passwordHash: true, email: true, emailVerifiedAt: true } })
    if (!user || payload.version !== passwordSessionVersion(user.passwordHash)) {
      return res.status(401).json({ message: 'Sessão inválida ou expirada.' })
    }
    if (env.EMAIL_VERIFICATION_REQUIRED && !user.emailVerifiedAt) return res.status(401).json({ message: 'Confirme seu e-mail antes de acessar seus dados.' })
    const request = req as AuthenticatedRequest
    request.userId = payload.sub
    request.userEmail = user.email
    next()
  } catch (error) {
    next(error)
  }
}
