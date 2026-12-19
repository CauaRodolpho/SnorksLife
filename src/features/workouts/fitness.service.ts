import { http } from '@/services/http'
import type { ExerciseTarget,WorkoutExercise } from './workout.types'
export type WorkoutDraft={name:string;date:string;duration:string;notes:string;exercises:WorkoutExercise[]}
export const loadDraft=()=>http<{draft:WorkoutDraft|null}>('/fitness-plans/draft')
export const saveDraft=(draft:WorkoutDraft)=>http<void>('/fitness-plans/draft',{method:'PUT',body:JSON.stringify(draft)})
export const deleteDraft=()=>http<void>('/fitness-plans/draft',{method:'DELETE'})
export type WorkoutPlan={id:string;name:string;weekday:number;exercises:string[];details?:ExerciseTarget[]|null}
export type WeightEntry={id:string;measuredOn:string;kilograms:number}
export type FitnessData={plans:WorkoutPlan[];weights:WeightEntry[]}
export const getFitness=()=>http<FitnessData>('/fitness-plans')
export const saveFitness=(path:string,data:unknown,method='POST')=>http<unknown>('/fitness-plans/'+path,{method,body:JSON.stringify(data)})
export const deleteFitness=(path:string)=>http<void>('/fitness-plans/'+path,{method:'DELETE'})
