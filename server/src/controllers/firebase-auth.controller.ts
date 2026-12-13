import type { Request, Response } from 'express'
import { z } from 'zod'
import { firebaseEnabled, verifyFirebaseIdentity } from '../services/firebase-auth.service.js'
import { resolveIdentity } from '../services/oauth-identity.service.js'
import { passwordSessionVersion, sessionCookieOptions, signSession } from '../utils/jwt.js'

export async function firebaseSession(req: Request, res: Response) {
  if (!firebaseEnabled()) return res.status(503).json({ message: 'Este método de acesso ainda não foi ativado.' })
  const parsed = z.object({ idToken: z.string().min(100).max(10000) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Não foi possível validar o acesso.' })
  try {
    const identity = await verifyFirebaseIdentity(parsed.data.idToken)
    const user = await resolveIdentity(identity)
    res.cookie('lifetracker_session', signSession({ sub: user.id, email: user.email, version: passwordSessionVersion(user.passwordHash) }), sessionCookieOptions)
    return res.json({ user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } })
  } catch (error) {
    if (error instanceof Error && error.message === 'ACCOUNT_EXISTS') return res.status(409).json({ message: 'Já existe uma conta com esse e-mail. Use o método original; contas não são vinculadas automaticamente.' })
    return res.status(401).json({ message: 'Confirme seu e-mail e entre novamente para validar o acesso.' })
  }
}
