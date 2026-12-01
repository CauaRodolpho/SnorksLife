import { env } from '../config/env.js'
import { prisma } from '../config/prisma.js'
import { syncUserNotifications } from './notification.service.js'
import { syncProactiveInsights } from './proactive-insight.service.js'

let running = false

export function startNotificationScheduler() {
  async function tick() {
    if (running) return
    running = true
    try {
      const users = await prisma.userSettings.findMany({
        where: { notifications: true },
        select: { userId: true },
      })
      for (const { userId } of users) {
        await syncUserNotifications(userId).catch((error) => {
          console.error('[notification-scheduler] user sync failed', { type: error instanceof Error ? error.name : 'UnknownError' })
        })
        await syncProactiveInsights(userId).catch((error) => {
          console.error('[proactive-insight-scheduler] user sync failed', { type: error instanceof Error ? error.name : 'UnknownError' })
        })
      }
    } catch (error) {
      console.error('[notification-scheduler]', { type: error instanceof Error ? error.name : 'UnknownError' })
    } finally {
      running = false
    }
  }

  const timer = setInterval(() => void tick(), env.PUSH_SYNC_INTERVAL_MS)
  timer.unref()
  setTimeout(() => void tick(), 10_000).unref()
  return () => clearInterval(timer)
}
