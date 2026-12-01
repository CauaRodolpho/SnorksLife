import { Router } from 'express'
import { createHabit, deleteHabit, getHabitSummary, listHabits, toggleHabit, updateHabit } from '../controllers/habit.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const habitRoutes = Router()
habitRoutes.use(requireAuth)
habitRoutes.get('/summary', getHabitSummary)
habitRoutes.get('/', listHabits)
habitRoutes.post('/', createHabit)
habitRoutes.put('/:id', updateHabit)
habitRoutes.delete('/:id', deleteHabit)
habitRoutes.post('/:id/toggle', toggleHabit)
