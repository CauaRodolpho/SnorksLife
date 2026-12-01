import { Router } from 'express'
import { createIntegration,deleteIntegration,listIntegrationOptions,listIntegrations } from '../controllers/integration.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
export const integrationRoutes=Router()
integrationRoutes.use(requireAuth)
integrationRoutes.get('/',listIntegrations)
integrationRoutes.get('/options',listIntegrationOptions)
integrationRoutes.post('/',createIntegration)
integrationRoutes.delete('/:id',deleteIntegration)
