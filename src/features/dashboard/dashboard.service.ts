import { http } from '@/services/http'
import type { DashboardData } from './dashboard.types'

export function getDashboard() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const params = new URLSearchParams({ from: start.toISOString(), to: end.toISOString() })
  return http<DashboardData>(`/dashboard?${params.toString()}`)
}
