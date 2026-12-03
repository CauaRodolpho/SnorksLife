import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { prisma } from '../config/prisma.js'

export const hashRecoveryCode = (code: string) => createHash('sha256').update(code.trim()).digest('hex')

export async function issueRecoveryCode(userId: string, currentPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } })
  if (!user || !await bcrypt.compare(currentPassword, user.passwordHash)) return null
  const code = randomBytes(32).toString('base64url')
  const result = await prisma.user.updateMany({ where: { id: userId, passwordHash: user.passwordHash }, data: { recoveryCodeHash: hashRecoveryCode(code) } })
  return result.count === 1 ? code : null
}

export async function recoverAccount(email: string, code: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() }, select: { id: true, recoveryCodeHash: true } })
  const received = hashRecoveryCode(code)
  const expected = user?.recoveryCodeHash ?? '0'.repeat(64)
  if (!timingSafeEqual(Buffer.from(received, 'hex'), Buffer.from(expected, 'hex')) || !user?.recoveryCodeHash) return false
  const passwordHash = await bcrypt.hash(newPassword, 12)
  // Compare-and-clear makes the code single-use even under concurrent requests.
  const result = await prisma.user.updateMany({ where: { id: user.id, recoveryCodeHash: received }, data: { passwordHash, recoveryCodeHash: null } })
  return result.count === 1
}
