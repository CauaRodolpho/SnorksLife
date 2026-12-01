import { Router } from 'express'
import { completeOnboarding, getOnboarding, skipOnboarding } from '../controllers/onboarding.controller.js'
import { requireAuth, authenticatedHandler } from '../middleware/auth.middleware.js'
export const onboardingRoutes = Router()
onboardingRoutes.use(requireAuth)
onboardingRoutes.get('/', authenticatedHandler(getOnboarding))
onboardingRoutes.put('/', authenticatedHandler(completeOnboarding))
onboardingRoutes.post('/skip', authenticatedHandler(skipOnboarding))
