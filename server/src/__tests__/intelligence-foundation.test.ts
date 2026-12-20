import { describe, expect, it } from 'vitest'
import { projectSafeQuery, isExplicitAction, hasUnsupportedPeriod } from '../intelligence/context/safe-query.js'
import { parseLocalActions, parseLocalAutomation } from '../intelligence/tools/local-actions.js'
import { taskInputSchema } from '../validators/task.validators.js'
import { transactionInputSchema } from '../validators/finance.validators.js'
import { calendarEventInputSchema } from '../validators/calendar.validators.js'
import { automationInputSchema } from '../validators/automation.validators.js'

const now = new Date('2026-12-19T23:50:00Z')
describe('Intelligence — privacidade e ações locais', () => {
  it('projeta somente valores fixos, sem dados da pessoa', () => {
    const query = projectSafeQuery('Resumo das finanças e treinos deste mês de Maria, maria@exemplo.com, R$ 1.624, senha SECRETA')
    expect(query).toEqual({ domains: ['finance','workout'], period: 'month', overview: true })
    expect(JSON.stringify(query)).not.toMatch(/Maria|exemplo|1624|SECRETA/i)
  })
  it('não trata perguntas ou negações como comandos', () => {
    expect(isExplicitAction('Como criar uma tarefa?')).toBe(false)
    expect(isExplicitAction('Não crie uma tarefa para trabalhar')).toBe(false)
    expect(parseLocalActions('Não crie uma tarefa para trabalhar', now)).toEqual([])
    expect(hasUnsupportedPeriod('Quanto gastei no mês passado?')).toBe(true)
  })
  it('prepara tarefa local usando amanhã no fuso do app', () => {
    const calls = parseLocalActions('Crie uma tarefa para revisar meu portfólio amanhã às 18h.', now)
    expect(calls).toHaveLength(1)
    expect(taskInputSchema.parse(calls[0]!.arguments)).toMatchObject({ title:'revisar meu portfólio', dueAt:'2026-12-20T21:00:00.000Z' })
  })
  it('prepara despesa com valor brasileiro sem transmitir o texto', () => {
    const calls = parseLocalActions('Registre R$ 1.250,50 de mercado como despesa hoje.', now)
    expect(transactionInputSchema.parse(calls[0]!.arguments)).toMatchObject({ amount:1250.5, description:'mercado', type:'expense', occurredAt:now })
  })
  it('prepara tarefa e calendário juntos, mas exige hora explícita', () => {
    const calls = parseLocalActions('Crie uma tarefa para treinar amanhã às 18h e coloque também no calendário.', now)
    expect(calls).toHaveLength(2)
    expect(calendarEventInputSchema.parse(calls[1]!.arguments)).toMatchObject({ title:'treinar', startsAt:'2026-12-20T21:00:00.000Z' })
    expect(parseLocalActions('Crie uma tarefa para treinar amanhã e coloque também no calendário.', now)).toEqual([])
  })
  it('valida automação com recorrência local', () => {
    expect(automationInputSchema.parse(parseLocalAutomation('Toda segunda, quarta e sexta às 18h me lembre de treinar.'))).toMatchObject({ frequency:'weekly', daysOfWeek:[1,3,5], hour:18, minute:0, actionType:'custom_reminder' })
    expect(parseLocalAutomation('Toda segunda às 29h me lembre de treinar.')).toBeNull()
    expect(parseLocalAutomation('Me lembre de treinar hoje.')).toBeNull()
  })
})
