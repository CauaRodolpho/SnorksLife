import { Router } from 'express'
import { changePassword, getProfile, getSettings, updateProfile, updateSettings } from '../controllers/account.controller.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { authLimiter } from '../middleware/security.middleware.js'

export const accountRoutes = Router()
accountRoutes.use(requireAuth)
accountRoutes.get('/profile', authenticatedHandler(getProfile))
accountRoutes.put('/profile', authenticatedHandler(updateProfile))
accountRoutes.put('/password', authLimiter, authenticatedHandler(changePassword))
accountRoutes.get('/settings', authenticatedHandler(getSettings))
accountRoutes.put('/settings', authenticatedHandler(updateSettings))
