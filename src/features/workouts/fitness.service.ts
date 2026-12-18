import { http } from '@/services/http'
export type WorkoutPlan={id:string;name:string;weekday:number;exercises:string[]}
export type WeightEntry={id:string;measuredOn:string;kilograms:number}
export type FitnessData={plans:WorkoutPlan[];weights:WeightEntry[]}
export const getFitness=()=>http<FitnessData>('/fitness-plans')
export const saveFitness=(path:string,data:unknown,method='POST')=>http<unknown>('/fitness-plans/'+path,{method,body:JSON.stringify(data)})
export const deleteFitness=(path:string)=>http<void>('/fitness-plans/'+path,{method:'DELETE'})
