import type { Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'

const areas = ['finance','workouts','nutrition','habits','tasks','goals','calendar'] as const
const schema = z.object({
  areas: z.array(z.enum(areas)).min(1, 'Escolha pelo menos uma área.'),
  goals: z.array(z.string().trim().min(2).max(80)).max(5).default([]),
  focus: z.string().trim().max(160).optional().nullable(),
  timezone: z.string().trim().min(2).max(80).default('America/Sao_Paulo'),
})

export async function getOnboarding(req: AuthenticatedRequest, res: Response) {
  const settings = await prisma.userSettings.upsert({ where: { userId: req.userId }, update: {}, create: { userId: req.userId } })
  return res.json({ onboarding: { completed: settings.onboardingCompleted, areas: JSON.parse(settings.onboardingAreas || '[]'), goals: JSON.parse(settings.onboardingGoals || '[]'), focus: settings.onboardingFocus } })
}

export async function completeOnboarding(req: AuthenticatedRequest, res: Response) {
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Dados inválidos.' })
  const settings = await prisma.userSettings.upsert({
    where: { userId: req.userId },
    update: { onboardingCompleted: true, onboardingAreas: JSON.stringify(parsed.data.areas), onboardingGoals: JSON.stringify(parsed.data.goals), onboardingFocus: parsed.data.focus || null, timezone: parsed.data.timezone },
    create: { userId: req.userId, onboardingCompleted: true, onboardingAreas: JSON.stringify(parsed.data.areas), onboardingGoals: JSON.stringify(parsed.data.goals), onboardingFocus: parsed.data.focus || null, timezone: parsed.data.timezone },
  })
  return res.json({ onboarding: { completed: true, areas: parsed.data.areas, goals: parsed.data.goals, focus: settings.onboardingFocus } })
}

export async function skipOnboarding(req: AuthenticatedRequest, res: Response) {
  await prisma.userSettings.upsert({ where: { userId: req.userId }, update: { onboardingCompleted: true }, create: { userId: req.userId, onboardingCompleted: true } })
  return res.status(204).send()
}
