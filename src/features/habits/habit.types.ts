export type HabitFrequency = 'daily' | 'weekdays' | 'weekly'

export interface HabitCompletion {
  id: string
  completedAt: string
}

export interface Habit {
  id: string
  name: string
  description?: string | null
  frequency: HabitFrequency
  targetPerWeek: number
  isActive: boolean
  completedToday: boolean
  thisWeekCount: number
  currentStreak: number
  consistency30d: number
  completions: HabitCompletion[]
  createdAt: string
  updatedAt: string
}

export interface HabitInput {
  name: string
  description?: string | null
  frequency: HabitFrequency
  targetPerWeek: number
  isActive: boolean
}

export interface HabitSummary {
  activeHabits: number
  completedToday: number
  averageConsistency: number
  bestStreak: number
  last7Days: { date: string; count: number }[]
}
