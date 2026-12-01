import webpush from 'web-push'
import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'

const configured = Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY)

if (configured) {
  webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY!, env.VAPID_PRIVATE_KEY!)
}

export function getPushConfig() {
  return { enabled: configured, publicKey: configured ? env.VAPID_PUBLIC_KEY! : null }
}

interface PushPayload {
  title: string
  body: string
  url?: string
  tag?: string
  level?: string
}

export async function sendPushToUser(userId: string, payload: PushPayload) {
  if (!configured) return { sent: 0, removed: 0 }

  const subscriptions = await prisma.pushSubscription.findMany({ where: { userId } })
  let sent = 0
  let removed = 0

  await Promise.all(subscriptions.map(async (item) => {
    try {
      await webpush.sendNotification(
        {
          endpoint: item.endpoint,
          keys: { p256dh: item.p256dh, auth: item.auth },
        },
        JSON.stringify(payload),
        { TTL: 60 * 60 }
      )
      sent++
    } catch (error) {
      const statusCode = typeof error === 'object' && error && 'statusCode' in error
        ? Number((error as { statusCode?: number }).statusCode)
        : 0

      if (statusCode === 404 || statusCode === 410) {
        await prisma.pushSubscription.delete({ where: { endpoint: item.endpoint } }).catch(() => undefined)
        removed++
        return
      }
      console.error('[web-push] delivery failed', { statusCode })
    }
  }))

  return { sent, removed }
}
