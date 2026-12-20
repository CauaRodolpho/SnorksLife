import { describe, expect, it } from 'vitest'
import { planQuery, resolveTools } from '../intelligence/orchestrator/query-plan.js'
describe('planejador local', () => {
  it('consulta todos os domínios explícitos e não inclui um domínio inventado', () => {
    const plan = planQuery('Finanças e treinos este mês')
    expect(plan.days).toBe(30)
    expect(resolveTools(plan.domains, ['calendar','workout'])).toEqual(['get_workout_summary','get_finance_summary'])
  })
  it('não transforma consulta desconhecida em visão geral', () => {
    expect(planQuery('Resumo do livro desconhecido').domains).toEqual([])
    expect(planQuery('Como foi minha semana no geral?').domains.length).toBeGreaterThan(1)
  })
})
