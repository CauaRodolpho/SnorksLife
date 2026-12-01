import { http } from '@/services/http'
export interface Insight{
  id:string
  category:'finance'|'workouts'|'habits'|'tasks'|'goals'
  severity:'info'|'warning'|'positive'
  title:string
  message:string
  metric:string
  comparison?:string
  path:string
}
export const getInsights=()=>http<{generatedAt:string;insights:Insight[]}>('/insights')
