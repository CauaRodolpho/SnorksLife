import { classifySafeQuery } from '../intelligence/providers/gemini.provider.js'
import { hasUnsupportedPeriod } from '../intelligence/context/safe-query.js'
import { planQuery, resolveTools } from '../intelligence/orchestrator/query-plan.js'
import { composeToolAnswer, runAssistantTool, type ToolResult } from './assistant-tools.service.js'

export async function routeWithGeminiTools(userId: string, question: string, allowClassification = true) {
  if (hasUnsupportedPeriod(question)) return null
  const { query, domains, days } = planQuery(question)
  if (!domains.length) return null
  const selected = allowClassification && query.domains.length > 1 && !query.overview ? await classifySafeQuery(query) : null
  const names = resolveTools(domains, selected ?? [])
  const outcomes = await Promise.allSettled(names.map(name => runAssistantTool(userId, name, { days })))
  const results = outcomes.flatMap(result => result.status === 'fulfilled' ? [result.value] : []) as ToolResult[]
  const failed = names.filter((_, index) => outcomes[index]?.status === 'rejected')
  const combined = composeToolAnswer(results, days)
  return {
    answer: combined.answer + (failed.length ? '\n\nNão foi possível consultar todos os módulos agora. Os dados indisponíveis não foram contabilizados.' : ''),
    evidence: combined.evidence, intent: 'tools.combined',
    suggestions: ['Como foi minha semana no geral?', 'Como estão minhas finanças e tarefas?'],
    source: selected?.length ? 'gemini-tools' as const : 'deterministic' as const,
    tools: names.filter(name => !failed.includes(name)),
  }
}
