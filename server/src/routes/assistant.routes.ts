import { activityRoutes } from './activity-rules.routes.js'
import { Router } from 'express'
import { assistantPreference, updateAssistantPreference, askAssistant, assistantBriefing, assistantConversations, assistantHistory, assistantStatus, cancelAssistantAction, clearAssistantHistory, confirmAssistantAction } from '../controllers/assistant.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import { rateLimit } from '../middleware/security.middleware.js'

export const assistantRoutes=Router()
assistantRoutes.use(requireAuth)
assistantRoutes.get('/status',assistantStatus)
assistantRoutes.get('/briefing',rateLimit({windowMs:60_000,limit:12,prefix:'assistant-briefing'}),assistantBriefing)
const readLimit=rateLimit({windowMs:60_000,limit:45,prefix:'assistant-read',identity:'user'})
const actionLimit=rateLimit({windowMs:60_000,limit:15,prefix:'assistant-action',identity:'user'})
assistantRoutes.use('/activity-rules',readLimit,activityRoutes)
assistantRoutes.get('/conversations',readLimit,assistantConversations)
assistantRoutes.get('/history',readLimit,assistantHistory)
assistantRoutes.get('/preference',readLimit,assistantPreference)
assistantRoutes.put('/preference',actionLimit,updateAssistantPreference)
assistantRoutes.post('/ask',rateLimit({windowMs:60_000,limit:12,prefix:'assistant'}),rateLimit({windowMs:60_000,limit:12,prefix:'assistant-user',identity:'user'}),askAssistant)
assistantRoutes.post('/actions/:id/confirm',actionLimit,confirmAssistantAction)
assistantRoutes.post('/actions/:id/cancel',actionLimit,cancelAssistantAction)
assistantRoutes.delete('/history',actionLimit,clearAssistantHistory)

