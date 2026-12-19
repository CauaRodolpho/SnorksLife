import { describe, expect, it } from 'vitest'
import { blankExercise, completedVolume, exerciseRecords, completedExercises, exerciseHistory, normalizeExerciseName, repeatWorkout, restSeconds } from '../../../src/features/workouts/workout-session'
import type { Workout } from '../../../src/features/workouts/workout.types'

const workout: Workout = {
  id: 'test-workout', name: 'Treino de teste', performedAt: '2026-12-01T12:00:00Z',
  durationMinutes: 20, notes: null, createdAt: '2026-12-01T12:00:00Z', updatedAt: '2026-12-01T12:00:00Z',
  exercises: [{ id: 'old-exercise', name: 'Elevação lateral', sets: [
    { id: 'old-set', reps: 10, weightKg: 5, completed: true },
    { id: 'unfinished-set', reps: 8, weightKg: 5, completed: false },
  ] }],
}

describe('guided workout helpers', () => {
  it('repeats the structure without carrying over performed values or ids', () => {
    expect(repeatWorkout(workout)).toEqual([{ name: 'Elevação lateral', notes: '', sets: [
      { reps: null, weightKg: null, completed: false },
      { reps: null, weightKg: null, completed: false },
    ] }])
  })
  it('excludes unfinished exercises and sets without modifying the input', () => {
    const input = [workout.exercises[0], blankExercise(false)]
    expect(completedExercises(input)).toHaveLength(1)
    expect(completedExercises(input)[0].sets).toHaveLength(1)
    expect(input[0].sets).toHaveLength(2)
    expect(completedExercises([blankExercise(false)])).toEqual([])
  })
  it('matches history ignoring case, accents and extra spaces; excludes unfinished sets', () => {
    expect(normalizeExerciseName(' ELEVAÇÃO   Lateral ')).toBe('elevacao lateral')
    const later = { ...workout, id: 'new', performedAt: '2026-12-02T12:00:00Z' }
    const history = exerciseHistory([workout, later], 'elevacao lateral')
    expect(history.map(entry => entry.workoutId)).toEqual(['new', workout.id])
    expect(history[0].sets).toHaveLength(1)
    expect(exerciseHistory([workout], '')).toEqual([])
  })
  it('counts only completed sets in volume and exercise records',()=>{
    expect(completedVolume(workout)).toBe(50)
    expect(exerciseRecords([workout],'elevação lateral')[0]).toMatchObject({maxLoad:5,volume:50})
  })
  it('uses an absolute timer deadline and never returns a negative time', () => {
    expect(restSeconds(61000, 1000)).toBe(60)
    expect(restSeconds(61000, 60500)).toBe(1)
    expect(restSeconds(61000, 65000)).toBe(0)
  })
})
