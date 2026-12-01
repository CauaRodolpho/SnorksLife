import { http } from '@/services/http'
import type { Habit, HabitInput, HabitSummary } from './habit.types'

export const listHabits = () => http<Habit[]>('/habits')
export const getHabitSummary = () => http<HabitSummary>('/habits/summary')
export const createHabit = (input: HabitInput) => http<Habit>('/habits', { method: 'POST', body: JSON.stringify(input) })
export const updateHabit = (id: string, input: HabitInput) => http<Habit>(`/habits/${id}`, { method: 'PUT', body: JSON.stringify(input) })
export const deleteHabit = (id: string) => http<void>(`/habits/${id}`, { method: 'DELETE' })
export const toggleHabit = (id: string) => http<Habit>(`/habits/${id}/toggle`, { method: 'POST', body: JSON.stringify({}) })
