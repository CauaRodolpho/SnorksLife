import { http } from '@/services/http'
import type { Goal, GoalInput, GoalStatus, GoalSummary } from './goal.types'
export const listGoals=()=>http<Goal[]>('/goals')
export const getGoalSummary=()=>http<GoalSummary>('/goals/summary')
export const createGoal=(input:GoalInput)=>http<Goal>('/goals',{method:'POST',body:JSON.stringify(input)})
export const updateGoal=(id:string,input:GoalInput)=>http<Goal>(`/goals/${id}`,{method:'PUT',body:JSON.stringify(input)})
export const updateGoalProgress=(id:string,progress:number)=>http<Goal>(`/goals/${id}/progress`,{method:'PATCH',body:JSON.stringify({progress})})
export const updateGoalStatus=(id:string,status:GoalStatus)=>http<Goal>(`/goals/${id}/status`,{method:'PATCH',body:JSON.stringify({status})})
export const deleteGoal=(id:string)=>http<void>(`/goals/${id}`,{method:'DELETE'})
