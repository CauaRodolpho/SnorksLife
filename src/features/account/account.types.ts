export type ThemePreference = 'light' | 'dark' | 'system'

export interface Profile {
  id: string
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface UserSettings {
  theme: ThemePreference
  language: 'pt-BR'
  timezone: string
  notifications: boolean
  habitReminders: boolean
  taskReminders: boolean
  goalReminders: boolean
  nutritionReminders: boolean
  workoutReminders: boolean
  weeklySummary: boolean
}
