import { classifySafeQuery } from '../intelligence/providers/gemini.provider.js'
import { projectSafeQuery, hasUnsupportedPeriod, isGlobalOverview, domainNames, type Domain } from '../intelligence/context/safe-query.js'
import { composeToolAnswer, runAssistantTool, type ToolName } from './assistant-tools.service.js'

const tools: Record<Domain, ToolName> = {
  finance: 'get_finance_summary', workout: 'get_workout_summary', habit: 'get_habit_summary',
  task: 'get_task_summary', goal: 'get_goal_summary', nutrition: 'get_nutrition_summary', calendar: 'get_calendar_summary',
}

export async function routeWithGeminiTools(userId: string, question: string) {
  if (hasUnsupportedPeriod(question)) return null
  const query = projectSafeQuery(question)
  if (!query.domains.length && !isGlobalOverview(question)) return null
  // Most queries have enough signals to route locally. Gemini can prioritize
  // ambiguous multi-module requests, but never sees the original message.
  const selected = query.domains.length > 1 && !query.overview ? await classifySafeQuery(query) : null
  const domains = query.domains.length ? [...new Set([...(selected ?? []), ...query.domains])] : [...domainNames]
  const days = query.period === 'today' ? 1 : query.period === 'month' ? 30 : 7
  const names = [...new Set(domains.map(domain => tools[domain]))]
  const results = await Promise.all(names.map(name => runAssistantTool(userId, name, { days })))
  const combined = composeToolAnswer(results, days)
  return {
    answer: combined.answer, evidence: combined.evidence, intent: 'tools.combined',
    suggestions: ['Como foi minha semana no geral?', 'Como estão minhas finanças e tarefas?'],
    source: selected?.length ? 'gemini-tools' as const : 'deterministic' as const,
    tools: names,
  }
}
