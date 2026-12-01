import { Router } from 'express'
import { createTask, deleteTask, getTaskSummary, listTasks, updateTask, updateTaskStatus } from '../controllers/task.controller.js'
import { requireAuth } from '../middleware/auth.middleware.js'

export const taskRoutes = Router()
taskRoutes.use(requireAuth)
taskRoutes.get('/summary', getTaskSummary)
taskRoutes.get('/', listTasks)
taskRoutes.post('/', createTask)
taskRoutes.put('/:id', updateTask)
taskRoutes.patch('/:id/status', updateTaskStatus)
taskRoutes.delete('/:id', deleteTask)
