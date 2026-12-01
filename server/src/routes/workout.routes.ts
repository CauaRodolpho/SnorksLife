import { Router } from 'express'
import { createWorkout, deleteWorkout, getWorkoutSummary, listWorkouts, updateWorkout } from '../controllers/workout.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const workoutRoutes = Router()
workoutRoutes.use(requireAuth)
workoutRoutes.get('/summary', getWorkoutSummary)
workoutRoutes.get('/', listWorkouts)
workoutRoutes.post('/', createWorkout)
workoutRoutes.put('/:id', updateWorkout)
workoutRoutes.delete('/:id', deleteWorkout)
