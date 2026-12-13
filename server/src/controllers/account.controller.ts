import bcrypt from 'bcryptjs'
import type { Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { passwordSchema, profileSchema, settingsSchema } from '../validators/account.validators.js'
import { passwordSessionVersion, signSession, sessionCookieOptions } from '../utils/jwt.js'
import { env } from '../config/env.js'

const settingsSelect = {
  theme: true,
  language: true,
  timezone: true,
  notifications: true,
  habitReminders: true,
  taskReminders: true,
  goalReminders: true,
  nutritionReminders: true,
  workoutReminders: true,
  weeklySummary: true,
} as const

export async function getProfile(req: AuthenticatedRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true },
  })
  if (!user) return res.status(404).json({ message: 'Usuário não encontrado.' })
  return res.json({ user })
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  const parsed = profileSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  if (env.EMAIL_VERIFICATION_REQUIRED && parsed.data.email.trim().toLowerCase() !== req.userEmail.toLowerCase()) return res.status(400).json({ message: 'A troca de e-mail está temporariamente indisponível. Seu endereço verificado será preservado.' })

  const emailOwner = await prisma.user.findFirst({ where: { email: parsed.data.email, NOT: { id: req.userId } }, select: { id: true } })
  if (emailOwner) return res.status(409).json({ message: 'Este e-mail já está em uso.' })

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { ...parsed.data, ...(parsed.data.email.trim().toLowerCase() !== req.userEmail.toLowerCase() ? { emailVerifiedAt: null, emailVerificationHash: null, emailVerificationExpiresAt: null, emailVerificationSentAt: null, emailLoginCodeHash: null, emailLoginCodeExpiresAt: null } : {}) },
    select: { id: true, name: true, email: true, createdAt: true, updatedAt: true },
  })
  return res.json({ user })
}

export async function changePassword(req: AuthenticatedRequest, res: Response) {
  const parsed = passwordSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })

  const user = await prisma.user.findUnique({ where: { id: req.userId }, select: { passwordHash: true } })
  if (!user) return res.status(404).json({ message: 'Usuário não encontrado.' })
  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash)
  if (!valid) return res.status(400).json({ message: 'Senha atual incorreta.' })

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12)
  await prisma.user.update({ where: { id: req.userId }, data: { passwordHash, recoveryCodeHash: null } })
  res.cookie('lifetracker_session', signSession({ sub: req.userId, email: req.userEmail, version: passwordSessionVersion(passwordHash) }), sessionCookieOptions)
  return res.status(204).send()
}

export async function getSettings(req: AuthenticatedRequest, res: Response) {
  const settings = await prisma.userSettings.upsert({
    where: { userId: req.userId },
    update: {},
    create: { userId: req.userId },
    select: settingsSelect,
  })
  return res.json({ settings })
}

export async function updateSettings(req: AuthenticatedRequest, res: Response) {
  const parsed = settingsSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Preferências inválidas.' })
  const settings = await prisma.userSettings.upsert({
    where: { userId: req.userId },
    update: parsed.data,
    create: { userId: req.userId, ...parsed.data },
    select: settingsSelect,
  })
  return res.json({ settings })
}
