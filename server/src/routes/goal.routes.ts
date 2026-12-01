import { Router } from 'express'
import { createGoal, deleteGoal, getGoalSummary, listGoals, updateGoal, updateGoalProgress, updateGoalStatus } from '../controllers/goal.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const goalRoutes = Router()
goalRoutes.use(requireAuth)
goalRoutes.get('/summary', getGoalSummary)
goalRoutes.get('/', listGoals)
goalRoutes.post('/', createGoal)
goalRoutes.put('/:id', updateGoal)
goalRoutes.patch('/:id/progress', updateGoalProgress)
goalRoutes.patch('/:id/status', updateGoalStatus)
goalRoutes.delete('/:id', deleteGoal)
