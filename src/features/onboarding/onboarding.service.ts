import { http } from '@/services/http'
export type LifeArea = 'finance'|'workouts'|'nutrition'|'habits'|'tasks'|'goals'|'calendar'
export type Onboarding = { completed:boolean; areas:LifeArea[]; goals:string[]; focus:string|null }
export const getOnboarding = () => http<{onboarding:Onboarding}>('/onboarding')
export const completeOnboarding = (data:{areas:LifeArea[];goals:string[];focus?:string;timezone:string}) => http<{onboarding:Onboarding}>('/onboarding',{method:'PUT',body:JSON.stringify(data)})
export const skipOnboarding = () => http<void>('/onboarding/skip',{method:'POST'})
