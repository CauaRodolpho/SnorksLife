import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { getPushConfig, sendPushToUser } from '../services/push.service.js'
import { subscriptionSchema } from '../validators/push.validators.js'


export function publicPushConfig(_req: Request, res: Response) {
  return res.json(getPushConfig())
}

export async function subscriptionStatus(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const count = await prisma.pushSubscription.count({ where: { userId } })
  return res.json({ enabled: getPushConfig().enabled, devices: count })
}

export async function subscribe(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  if (!getPushConfig().enabled) return res.status(503).json({ message: 'Web Push ainda não foi configurado no servidor.' })

  const parsed = subscriptionSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Subscription inválida.' })

  try {
  const item = await prisma.pushSubscription.upsert({
    where: { endpoint: parsed.data.endpoint, userId },
    update: {
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
      expirationTime: parsed.data.expirationTime == null ? null : BigInt(Math.trunc(parsed.data.expirationTime)),
      userAgent: req.get('user-agent')?.slice(0, 500) ?? null,
    },
    create: {
      userId,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
      expirationTime: parsed.data.expirationTime == null ? null : BigInt(Math.trunc(parsed.data.expirationTime)),
      userAgent: req.get('user-agent')?.slice(0, 500) ?? null,
    },
    select: { id: true, createdAt: true },
  })

  return res.status(201).json({ subscription: item })
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return res.status(409).json({ message: 'Subscription já vinculada a outra conta. Desative o push antes de trocar de conta.' })
    }
    throw error
  }
}

export async function unsubscribe(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const parsed = z.object({ endpoint: z.string().url() }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ message: 'Endpoint inválido.' })

  await prisma.pushSubscription.deleteMany({ where: { userId, endpoint: parsed.data.endpoint } })
  return res.status(204).send()
}

export async function testPush(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  if (!getPushConfig().enabled) return res.status(503).json({ message: 'Web Push ainda não foi configurado.' })
  const result = await sendPushToUser(userId, {
    title: 'LifeTracker',
    body: 'Web Push funcionando neste dispositivo.',
    url: '/notifications',
    tag: 'lifetracker-test',
    level: 'success',
  })
  return res.json(result)
}
