import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import { env } from './config/env.js'
import { prisma } from './config/prisma.js'
import { authRoutes } from './routes/auth.routes.js'
import { dashboardRoutes } from './routes/dashboard.routes.js'
import { financeRoutes } from './routes/finance.routes.js'
import { workoutRoutes } from './routes/workout.routes.js'
import { nutritionRoutes } from './routes/nutrition.routes.js'
import { habitRoutes } from './routes/habit.routes.js'
import { taskRoutes } from './routes/task.routes.js'
import { goalRoutes } from './routes/goal.routes.js'
import { calendarRoutes } from './routes/calendar.routes.js'
import { analyticsRoutes } from './routes/analytics.routes.js'
import { accountRoutes } from './routes/account.routes.js'
import { notificationRoutes } from './routes/notification.routes.js'
import { searchRoutes } from './routes/search.routes.js'
import { onboardingRoutes } from './routes/onboarding.routes.js'
import { apiLimiter, requestId, securityHeaders, verifyWriteOrigin } from './middleware/security.middleware.js'
import { pushRoutes } from './routes/push.routes.js'
import { privacyRoutes } from './routes/privacy.routes.js'
import { assistantRoutes } from './routes/assistant.routes.js'
import { automationRoutes } from './routes/automation.routes.js'
import { insightRoutes } from './routes/insight.routes.js'
import { integrationRoutes } from './routes/integration.routes.js'

import { fitnessRoutes } from './routes/fitness.routes.js'
import { libraryRoutes } from './routes/library.routes.js'
import { financePlanningRoutes } from './routes/finance-planning.routes.js'
import { productivityRoutes } from './routes/productivity.routes.js'

export const app = express()

app.disable('x-powered-by')
app.set('trust proxy', env.TRUST_PROXY || false)
app.use(requestId)
app.use(securityHeaders)
app.use(cors({ origin: env.CLIENT_URL, credentials: true, methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','X-Request-ID'] }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use('/api', apiLimiter)
app.use('/api', verifyWriteOrigin)

app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'lifetracker-api', version: '1.0.0' }))
app.get('/api/ready', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`
    return res.json({ status: 'ready', database: 'ok' })
  } catch {
    return res.status(503).json({ status: 'not-ready', database: 'unavailable' })
  }
})
app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/finance', financeRoutes)
app.use('/api/workouts', workoutRoutes)
app.use('/api/nutrition', nutritionRoutes)
app.use('/api/habits', habitRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/goals', goalRoutes)
app.use('/api/calendar', calendarRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/account', accountRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/search', searchRoutes)
app.use('/api/onboarding', onboardingRoutes)
app.use('/api/push', pushRoutes)
app.use('/api/privacy', privacyRoutes)
app.use('/api/assistant', assistantRoutes)
app.use('/api/automations', automationRoutes)
app.use('/api/insights', insightRoutes)
app.use('/api/integrations', integrationRoutes)

app.use('/api/fitness-plans', fitnessRoutes)
app.use('/api/library', libraryRoutes)
app.use('/api/finance-planning', financePlanningRoutes)
app.use('/api/productivity', productivityRoutes)

app.use((_req, res) => res.status(404).json({ message: 'Rota não encontrada.' }))

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const requestId = res.locals.requestId as string | undefined
  const status = typeof error === 'object' && error !== null && 'status' in error
    && typeof error.status === 'number' && [400, 413].includes(error.status) ? error.status : 500
  if (status === 500) console.error('[api-error]', { requestId, type: error instanceof Error ? error.name : 'UnknownError' })
  res.status(status).json({ message: status === 413 ? 'Corpo da requisição muito grande.' : status === 400 ? 'Requisição inválida.' : 'Erro interno do servidor.', requestId })
})
