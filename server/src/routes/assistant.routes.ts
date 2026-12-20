import { Router } from 'express'
import { askAssistant, assistantBriefing, assistantConversations, assistantHistory, assistantStatus, cancelAssistantAction, clearAssistantHistory, confirmAssistantAction } from '../controllers/assistant.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { rateLimit } from '../middleware/security.middleware.js'

export const assistantRoutes=Router()
assistantRoutes.use(requireAuth)
assistantRoutes.get('/status',assistantStatus)
assistantRoutes.get('/briefing',rateLimit({windowMs:60_000,limit:12,prefix:'assistant-briefing'}),assistantBriefing)
assistantRoutes.get('/conversations',assistantConversations)
assistantRoutes.get('/history',assistantHistory)
assistantRoutes.post('/ask',rateLimit({windowMs:60_000,limit:12,prefix:'assistant'}),askAssistant)
assistantRoutes.post('/actions/:id/confirm',confirmAssistantAction)
assistantRoutes.post('/actions/:id/cancel',cancelAssistantAction)
assistantRoutes.delete('/history',clearAssistantHistory)

