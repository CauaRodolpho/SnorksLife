export interface WorkoutSet {
  id?: string
  setNumber?: number
  reps: number | null
  weightKg: number | null
  completed: boolean
}

export interface WorkoutExercise {
  id?: string
  name: string
  notes?: string | null
  order?: number
  sets: WorkoutSet[]
}

export interface Workout {
  id: string
  name: string
  durationMinutes: number | null
  performedAt: string
  notes: string | null
  createdAt: string
  updatedAt: string
  exercises: WorkoutExercise[]
}

export interface WorkoutInput {
  name: string
  durationMinutes: number | null
  performedAt: string
  notes?: string | null
  exercises: WorkoutExercise[]
}

export interface WorkoutSummary {
  workoutCount: number
  durationMinutes: number
  exerciseCount: number
  setCount: number
  volumeKg: number
  weekly: { week: string; workouts: number }[]
}
