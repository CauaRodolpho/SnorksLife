import { projectSafeQuery, isGlobalOverview, domainNames, type Domain } from '../context/safe-query.js'
import type { ToolName } from '../../services/assistant-tools.service.js'

const registry: Record<Domain, ToolName> = {
  finance:'get_finance_summary', workout:'get_workout_summary', habit:'get_habit_summary',
  task:'get_task_summary', goal:'get_goal_summary', nutrition:'get_nutrition_summary', calendar:'get_calendar_summary', library:'get_library_summary', productivity:'get_productivity_summary',
}

export function planQuery(question: string) {
  const query = projectSafeQuery(question)
  const domains = query.domains.length ? query.domains : isGlobalOverview(question) ? [...domainNames] : []
  return { query, domains, days: query.period === 'today' ? 1 : query.period === 'month' ? 30 : 7,
    prefersTools: query.overview || domains.length > 1 || ((query.period === 'today' || query.period === 'week') && domains.some(d => d === 'finance' || d === 'workout')) }
}

export function resolveTools(domains: readonly Domain[], priority: readonly Domain[] = []) {
  const allowed = new Set(domains)
  return [...new Set([...priority.filter(d => allowed.has(d)), ...domains].map(d => registry[d]))]
}
