export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskStatus = 'pending' | 'in_progress' | 'completed'

export interface Task {
  id: string
  title: string
  description?: string | null
  priority: TaskPriority
  status: TaskStatus
  dueAt?: string | null
  completedAt?: string | null
  createdAt: string
  updatedAt: string
  isOverdue: boolean
  isDueToday: boolean
}

export interface TaskInput {
  title: string
  description?: string | null
  priority: TaskPriority
  status: TaskStatus
  dueAt?: string | null
}

export interface TaskSummary {
  total: number
  pending: number
  inProgress: number
  completed: number
  overdue: number
  dueToday: number
}
