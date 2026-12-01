import { http } from '@/services/http'
import type { Task, TaskInput, TaskStatus, TaskSummary } from './task.types'

export const listTasks = () => http<Task[]>('/tasks')
export const getTaskSummary = () => http<TaskSummary>('/tasks/summary')
export const createTask = (input: TaskInput) => http<Task>('/tasks', { method: 'POST', body: JSON.stringify(input) })
export const updateTask = (id: string, input: TaskInput) => http<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(input) })
export const updateTaskStatus = (id: string, status: TaskStatus) => http<Task>(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
export const deleteTask = (id: string) => http<void>(`/tasks/${id}`, { method: 'DELETE' })
