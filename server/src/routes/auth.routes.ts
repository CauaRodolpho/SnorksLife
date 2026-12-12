import { Router } from 'express'
import { login, logout, me, register } from '../controllers/auth.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { authLimiter } from '../middleware/security.middleware.js'
import { recoverPassword } from '../controllers/account-recovery.controller.js'
import { providers, startOAuth, finishOAuth } from '../controllers/oauth.controller.js'
import { requestVerification, verifyEmail } from '../controllers/email-verification.controller.js'

export const authRoutes = Router()
authRoutes.get('/providers', providers)
authRoutes.post('/request-verification', authLimiter, requestVerification)
authRoutes.post('/verify-email', authLimiter, verifyEmail)
authRoutes.get('/oauth/:provider', authLimiter, startOAuth)
authRoutes.get('/oauth/:provider/callback', authLimiter, finishOAuth)
authRoutes.post('/register', authLimiter, register)
authRoutes.post('/login', authLimiter, login)
authRoutes.post('/recover', authLimiter, recoverPassword)
authRoutes.post('/logout', logout)
authRoutes.get('/me', requireAuth, me)
