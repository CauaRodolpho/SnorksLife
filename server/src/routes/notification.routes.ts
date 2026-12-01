import { Router } from 'express'
import { deleteNotification, getNotificationSummary, listNotifications, markAllNotificationsRead, markNotificationRead, syncNotifications } from '../controllers/notification.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const notificationRoutes = Router()
notificationRoutes.use(requireAuth)
notificationRoutes.get('/', listNotifications)
notificationRoutes.get('/summary', getNotificationSummary)
notificationRoutes.post('/sync', syncNotifications)
notificationRoutes.patch('/read-all', markAllNotificationsRead)
notificationRoutes.patch('/:id/read', markNotificationRead)
notificationRoutes.delete('/:id', deleteNotification)
