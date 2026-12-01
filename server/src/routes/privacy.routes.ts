import { Router } from 'express'
import { deleteAccount, exportUserData } from '../controllers/privacy.controller.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
import { authLimiter } from '../middleware/security.middleware.js'

export const privacyRoutes = Router()
privacyRoutes.use(requireAuth)
privacyRoutes.get('/export', authenticatedHandler(exportUserData))
privacyRoutes.delete('/account', authLimiter, authenticatedHandler(deleteAccount))
