import { routeId } from '../utils/request-params.js'
import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'
import type { AuthenticatedRequest } from '../middleware/auth.middleware.js'
import { syncUserNotifications } from '../services/notification.service.js'

export async function listNotifications(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  await syncUserNotifications(userId)
  const notifications = await prisma.notification.findMany({ where: { userId, dismissedAt: null }, orderBy: { createdAt: 'desc' }, take: 100 })
  const unread = await prisma.notification.count({ where: { userId, readAt: null, dismissedAt: null } })
  return res.json({ notifications, unread })
}

export async function getNotificationSummary(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  await syncUserNotifications(userId)
  const [unread, recent] = await Promise.all([
    prisma.notification.count({ where: { userId, readAt: null, dismissedAt: null } }),
    prisma.notification.findMany({ where: { userId, dismissedAt: null }, orderBy: { createdAt: 'desc' }, take: 5 }),
  ])
  return res.json({ unread, recent })
}

export async function syncNotifications(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  await syncUserNotifications(userId)
  const unread = await prisma.notification.count({ where: { userId, readAt: null, dismissedAt: null } })
  return res.json({ unread })
}

export async function markNotificationRead(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const item = await prisma.notification.findFirst({ where: { id: routeId(req), userId } })
  if (!item) return res.status(404).json({ message: 'Notificação não encontrada.' })
  const notification = await prisma.notification.update({ where: { id: item.id }, data: { readAt: item.readAt ?? new Date() } })
  return res.json(notification)
}

export async function markAllNotificationsRead(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  await prisma.notification.updateMany({ where: { userId, readAt: null, dismissedAt: null }, data: { readAt: new Date() } })
  return res.status(204).send()
}

export async function deleteNotification(req: Request, res: Response) {
  const { userId } = req as AuthenticatedRequest
  const item = await prisma.notification.findFirst({ where: { id: routeId(req), userId } })
  if (!item) return res.status(404).json({ message: 'Notificação não encontrada.' })
  await prisma.notification.update({ where: { id: item.id }, data: { dismissedAt: new Date() } })
  return res.status(204).send()
}
