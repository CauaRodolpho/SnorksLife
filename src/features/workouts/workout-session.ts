import type { Workout, WorkoutExercise } from './workout.types'

export const exerciseCatalog = [
  'Agachamento livre', 'Agachamento goblet', 'Leg press', 'Cadeira extensora',
  'Mesa flexora', 'Cadeira flexora', 'Levantamento terra', 'Levantamento terra romeno',
  'Elevação pélvica', 'Afundo', 'Panturrilha em pé', 'Panturrilha sentado',
  'Supino reto', 'Supino inclinado', 'Crucifixo com halteres', 'Flexão de braço',
  'Puxada frontal', 'Remada baixa', 'Remada curvada', 'Remada unilateral',
  'Barra fixa', 'Desenvolvimento com halteres', 'Elevação lateral', 'Face pull',
  'Rosca direta', 'Rosca martelo', 'Tríceps na polia', 'Tríceps francês',
  'Prancha', 'Abdominal', 'Remada no aparelho', 'Caminhada',
] as const

export function normalizeExerciseName(name: string) {
  return name.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ')
}

export function blankExercise(completed = true): WorkoutExercise {
  return { name: '', notes: '', sets: [{ reps: null, weightKg: null, completed }] }
}

export function repeatWorkout(workout: Pick<Workout, 'exercises'>): WorkoutExercise[] {
  return workout.exercises.map(exercise => ({
    name: exercise.name,
    notes: '',
    sets: exercise.sets.map(() => ({ reps: null, weightKg: null, completed: false })),
  }))
}

// Only explicitly completed sets enter a guided session's persisted record.
export function completedExercises(exercises: WorkoutExercise[]): WorkoutExercise[] {
  return exercises.map(exercise => ({ ...exercise, sets: exercise.sets.filter(set => set.completed) }))
    .filter(exercise => exercise.sets.length > 0)
}

export function exerciseHistory(workouts: Workout[], name: string) {
  const key = normalizeExerciseName(name)
  if (!key) return []
  return workouts.flatMap(workout => workout.exercises
    .filter(exercise => normalizeExerciseName(exercise.name) === key)
    .map(exercise => ({ workoutId: workout.id, performedAt: workout.performedAt, sets: exercise.sets.filter(set => set.completed) })))
    .filter(entry => entry.sets.length > 0)
    .sort((left, right) => Date.parse(right.performedAt) - Date.parse(left.performedAt))
}

export function restSeconds(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}
