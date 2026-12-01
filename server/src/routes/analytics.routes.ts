import { Router } from 'express'
import { getAnalyticsOverview } from '../controllers/analytics.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const analyticsRoutes = Router()
analyticsRoutes.use(requireAuth)
analyticsRoutes.get('/', getAnalyticsOverview)
