import { Router } from 'express'
import { createCalendarEvent, deleteCalendarEvent, getCalendarSummary, listCalendarItems, updateCalendarEvent } from '../controllers/calendar.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const calendarRoutes = Router()

calendarRoutes.use(requireAuth)
calendarRoutes.get('/', listCalendarItems)
calendarRoutes.get('/summary', getCalendarSummary)
calendarRoutes.post('/events', createCalendarEvent)
calendarRoutes.put('/events/:id', updateCalendarEvent)
calendarRoutes.delete('/events/:id', deleteCalendarEvent)
