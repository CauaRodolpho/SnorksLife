import { http } from '@/services/http'
import type { Workout, WorkoutInput, WorkoutSummary } from './workout.types'

export async function listWorkouts() { return (await http<{ workouts: Workout[] }>('/workouts')).workouts }
export async function getWorkoutSummary() { return http<WorkoutSummary>('/workouts/summary') }
export async function createWorkout(input: WorkoutInput) { return (await http<{ workout: Workout }>('/workouts', { method: 'POST', body: JSON.stringify(input) })).workout }
export async function updateWorkout(id: string, input: WorkoutInput) { return (await http<{ workout: Workout }>(`/workouts/${id}`, { method: 'PUT', body: JSON.stringify(input) })).workout }
export async function deleteWorkout(id: string) { return http<void>(`/workouts/${id}`, { method: 'DELETE' }) }
