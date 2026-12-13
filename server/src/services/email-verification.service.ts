import { createHash, randomBytes } from 'node:crypto'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'

export const verificationHash = (token: string) => createHash('sha256').update(token).digest('hex')

export async function sendVerification(userId: string, email: string) {
  if (!env.RESEND_API_KEY || !env.AUTH_EMAIL_FROM) throw new Error('EMAIL_UNAVAILABLE')
  const now = new Date(), token = randomBytes(32).toString('base64url')
  const hash = verificationHash(token)
  // Atomic cooldown also bounds sends across API instances. Never return the raw token.
  const result = await prisma.user.updateMany({
    where: { id: userId, email, emailVerifiedAt: null, OR: [{ emailVerificationSentAt: null }, { emailVerificationSentAt: { lt: new Date(now.getTime() - 60_000) } }] },
    data: { emailVerificationHash: hash, emailVerificationExpiresAt: new Date(now.getTime() + 30 * 60_000), emailVerificationSentAt: now },
  })
  if (result.count !== 1) return
  const link = new URL('/verify-email', env.CLIENT_URL)
  // Fragment keeps the verification secret out of ordinary HTTP request/access logs.
  link.hash = new URLSearchParams({ token }).toString()
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `verify-${hash}` },
      body: JSON.stringify({ from: env.AUTH_EMAIL_FROM, to: [email], subject: 'Confirme seu e-mail no SnorksLife', text: `Confirme seu e-mail para acessar o SnorksLife:\n\n${link.href}\n\nO link expira em 30 minutos e só pode ser usado uma vez. Se não foi você, ignore esta mensagem.` }),
    })
    if (!response.ok) throw new Error('EMAIL_UNAVAILABLE')
  } catch {
    await prisma.user.updateMany({ where: { id: userId, emailVerificationHash: hash }, data: { emailVerificationHash: null, emailVerificationExpiresAt: null, emailVerificationSentAt: null } })
    throw new Error('EMAIL_UNAVAILABLE')
  }
}

export async function confirmEmail(token: string) {
  const now = new Date()
  const hash = verificationHash(token)
  const user = await prisma.user.findUnique({ where: { emailVerificationHash: hash }, select: { id: true, name: true, email: true, createdAt: true, passwordHash: true } })
  if (!user) return null
  const result = await prisma.user.updateMany({
    where: { id: user.id, email: user.email, passwordHash: user.passwordHash, emailVerificationHash: hash, emailVerificationExpiresAt: { gt: now }, emailVerifiedAt: null },
    data: { emailVerifiedAt: now, emailVerificationHash: null, emailVerificationExpiresAt: null, emailVerificationSentAt: null },
  })
  return result.count === 1 ? user : null
}
