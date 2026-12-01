import { Router } from 'express'
import { publicPushConfig, subscribe, subscriptionStatus, testPush, unsubscribe } from '../controllers/push.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const pushRoutes = Router()
pushRoutes.get('/config', publicPushConfig)
pushRoutes.use(requireAuth)
pushRoutes.get('/status', subscriptionStatus)
pushRoutes.post('/subscribe', subscribe)
pushRoutes.post('/unsubscribe', unsubscribe)
pushRoutes.post('/test', testPush)
