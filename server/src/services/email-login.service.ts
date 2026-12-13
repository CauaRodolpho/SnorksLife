import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'

// Keyed digest prevents brute-forcing a six-digit code from a database-only leak.
export function emailLoginHash(email: string, passwordHash: string, code: string) {
  return createHmac('sha256', env.JWT_SECRET).update(JSON.stringify(['email-login-v1', email.trim().toLowerCase(), passwordHash, code])).digest('hex')
}

export async function requestEmailLogin(email: string) {
  const normalized = email.trim().toLowerCase()
  const user = await prisma.user.findUnique({ where: { email: normalized }, select: { id: true, passwordHash: true } })
  if (!user) return
  const now = new Date(), code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const hash = emailLoginHash(normalized, user.passwordHash, code)
  const claimed = await prisma.user.updateMany({
    where: { id: user.id, email: normalized, passwordHash: user.passwordHash, OR: [{ emailLoginCodeSentAt: null }, { emailLoginCodeSentAt: { lt: new Date(now.getTime() - 60_000) } }] },
    data: { emailLoginCodeHash: hash, emailLoginCodeExpiresAt: new Date(now.getTime() + 10 * 60_000), emailLoginCodeSentAt: now, emailLoginCodeAttempts: 0 },
  })
  if (claimed.count !== 1) return
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(15000),
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `email-login-${hash}` },
      body: JSON.stringify({ from: env.AUTH_EMAIL_FROM, to: [normalized], subject: 'Seu código de acesso ao SnorksLife', text: `Seu código de acesso é: ${code}\n\nVálido por 10 minutos e apenas uma vez. Não compartilhe este código. Se não solicitou o acesso, ignore esta mensagem.` }),
    })
    if (!response.ok) throw new Error('DELIVERY_FAILED')
  } catch {
    await prisma.user.updateMany({ where: { id: user.id, emailLoginCodeHash: hash }, data: { emailLoginCodeHash: null, emailLoginCodeExpiresAt: null } })
    // Same public response for absent account, cooldown and delivery failure.
    console.warn('[email-login] delivery failed; no credentials or recipient logged')
  }
}

export async function verifyEmailLogin(email: string, code: string) {
  const normalized = email.trim().toLowerCase(), now = new Date()
  const user = await prisma.user.findUnique({ where: { email: normalized } })
  if (!user?.emailLoginCodeHash || !user.emailLoginCodeExpiresAt || user.emailLoginCodeExpiresAt <= now) return null
  // Count attempts atomically before checking, including concurrent guesses.
  const attempt = await prisma.user.updateMany({
    where: { id: user.id, email: normalized, passwordHash: user.passwordHash, emailLoginCodeHash: user.emailLoginCodeHash, emailLoginCodeExpiresAt: { gt: now }, emailLoginCodeAttempts: { lt: 5 } },
    data: { emailLoginCodeAttempts: { increment: 1 } },
  })
  if (attempt.count !== 1) return null
  const received = Buffer.from(emailLoginHash(normalized, user.passwordHash, code), 'hex')
  const expected = Buffer.from(user.emailLoginCodeHash, 'hex')
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null
  const consumed = await prisma.user.updateMany({
    where: { id: user.id, email: normalized, passwordHash: user.passwordHash, emailLoginCodeHash: user.emailLoginCodeHash, emailLoginCodeExpiresAt: { gt: new Date() } },
    data: { emailLoginCodeHash: null, emailLoginCodeExpiresAt: null, emailVerifiedAt: now },
  })
  return consumed.count === 1 ? { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, passwordHash: user.passwordHash } : null
}
