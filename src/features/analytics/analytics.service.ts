import { http } from '@/services/http'
import type { AnalyticsOverview } from './analytics.types'

export function getAnalyticsOverview() {
  return http<AnalyticsOverview>('/analytics')
}
