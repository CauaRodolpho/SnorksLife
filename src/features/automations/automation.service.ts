import { http } from '@/services/http'

export type AutomationAction='create_task'|'weekly_summary'|'habit_reminder'|'custom_reminder'
export interface Automation {
  id:string
  name:string
  actionType:AutomationAction
  payload:Record<string,unknown>
  frequency:'daily'|'weekly'
  daysOfWeek:number[]
  hour:number
  minute:number
  timezone:string
  isEnabled:boolean
  lastRunAt:string|null
  createdAt:string
}
export interface AutomationInput {
  name:string
  actionType:AutomationAction
  payload:Record<string,unknown>
  frequency:'daily'|'weekly'
  daysOfWeek:number[]
  hour:number
  minute:number
  timezone:string
  isEnabled:boolean
}
export const listAutomations=()=>http<{automations:Automation[]}>('/automations')
export const createAutomation=(data:AutomationInput)=>http<{automation:Automation}>('/automations',{method:'POST',body:JSON.stringify(data)})
export const updateAutomation=(id:string,data:AutomationInput)=>http<{automation:Automation}>(`/automations/${id}`,{method:'PUT',body:JSON.stringify(data)})
export const toggleAutomation=(id:string)=>http<{automation:Automation}>(`/automations/${id}/toggle`,{method:'PATCH'})
export const deleteAutomation=(id:string)=>http<void>(`/automations/${id}`,{method:'DELETE'})
