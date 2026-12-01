import { http } from '@/services/http'
export type EntityType='goal'|'task'|'habit'|'workout'|'event'|'finance'
export interface IntegrationOption{type:EntityType;id:string;title:string;path:string}
export interface LifeLink{ id:string;label:string|null;createdAt:string;source:IntegrationOption;target:IntegrationOption }
export const listIntegrationOptions=()=>http<{options:IntegrationOption[]}>('/integrations/options')
export const listIntegrations=()=>http<{links:LifeLink[]}>('/integrations')
export const createIntegration=(data:{sourceType:EntityType;sourceId:string;targetType:EntityType;targetId:string;label?:string})=>http('/integrations',{method:'POST',body:JSON.stringify(data)})
export const deleteIntegration=(id:string)=>http<void>(`/integrations/${id}`,{method:'DELETE'})
