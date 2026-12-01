import { Router } from 'express'
import { createAutomation, deleteAutomation, listAutomations, toggleAutomation, updateAutomation } from '../controllers/automation.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
export const automationRoutes=Router()
automationRoutes.use(requireAuth)
automationRoutes.get('/',listAutomations)
automationRoutes.post('/',createAutomation)
automationRoutes.put('/:id',updateAutomation)
automationRoutes.patch('/:id/toggle',toggleAutomation)
automationRoutes.delete('/:id',deleteAutomation)
