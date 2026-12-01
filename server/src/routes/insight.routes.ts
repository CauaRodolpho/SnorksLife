import { Router } from 'express'
import { listInsights } from '../controllers/insight.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
export const insightRoutes=Router()
insightRoutes.use(requireAuth)
insightRoutes.get('/',listInsights)
