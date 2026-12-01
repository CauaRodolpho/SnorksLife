import bcrypt from 'bcryptjs'
import { prisma } from '../config/prisma.js'
import { passwordSessionVersion } from '../utils/jwt.js'

export async function createUser(input: { name: string; email: string; password: string }) {
  const email = input.email.trim().toLowerCase()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new Error('EMAIL_IN_USE')

  const passwordHash = await bcrypt.hash(input.password, 12)
  const user = await prisma.user.create({
    data: {
      name: input.name,
      email,
      passwordHash,
      settings: { create: {} },
    },
    select: { id: true, name: true, email: true, createdAt: true },
  })
  return { ...user, sessionVersion: passwordSessionVersion(passwordHash) }
}

export async function authenticateUser(input: { email: string; password: string }) {
  const email = input.email.trim().toLowerCase()
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) return null

  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, sessionVersion: passwordSessionVersion(user.passwordHash) }
}
