import { app } from './app.js'
import { env } from './config/env.js'
import { prisma } from './config/prisma.js'
import { startNotificationScheduler } from './services/notification.scheduler.js'
import { startAutomationScheduler } from './services/automation.service.js'

const stopScheduler = startNotificationScheduler()
const stopAutomationScheduler = startAutomationScheduler()

const server = app.listen(env.PORT, '0.0.0.0', () => {
  console.log(`LifeTracker API ativa na porta ${env.PORT}`)
})

async function shutdown(signal: string) {
  console.log(`[shutdown] ${signal}`)
  stopScheduler()
  stopAutomationScheduler()
  server.close(async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT', () => void shutdown('SIGINT'))
