import { describe, expect, it } from 'vitest'
import { habitSuggestions, taskSuggestions, goalSuggestions } from '../../../src/features/getting-started/suggestions'
import { habitInputSchema } from '../validators/habit.validators.js'
import { taskInputSchema } from '../validators/task.validators.js'
import { goalInputSchema } from '../validators/goal.validators.js'
import { findGuide } from '../services/app-guide.js'

describe('sugestões de primeiros passos', () => {
  it('apresenta a nova marca e mantém compatibilidade com perguntas usando o nome antigo', () => {
    for (const name of ['SnorksLife', 'Snorks Life', 'Ritunexo', 'LifeTracker']) {
      const guide = findGuide(`O que é ${name}?`)
      expect(guide?.path).toBe('/guide')
      expect(guide?.description).toContain('SnorksLife')
    }
  })
  it('todos os rascunhos são aceitos pelos validadores reais da API', () => {
    for (const item of habitSuggestions) expect(habitInputSchema.safeParse(item.values).success, item.id).toBe(true)
    for (const item of taskSuggestions) expect(taskInputSchema.safeParse(item.values).success, item.id).toBe(true)
    for (const item of goalSuggestions) expect(goalInputSchema.safeParse(item.values).success, item.id).toBe(true)
  })
  it('começa sem conclusões, progresso ou prazo fictícios e aceita alterações', () => {
    for (const item of taskSuggestions) { expect(item.values.status).toBe('pending'); expect(item.values.dueAt).toBeNull() }
    for (const item of goalSuggestions) { expect(item.values.progress).toBe(0); expect(item.values.targetDate).toBeNull() }
    const draft = structuredClone(habitSuggestions[0].values)
    draft.name = 'Minha quantidade de água'
    draft.frequency = 'weekly'
    draft.targetPerWeek = 4
    expect(habitInputSchema.safeParse(draft).success).toBe(true)
    expect(habitSuggestions[0].values.name).not.toBe(draft.name)
  })
  it('não confunde consulta de dados nem pedido de ação com apresentação', () => {
    for (const question of ['Qual é meu saldo?', 'Crie uma tarefa para amanhã', 'Como foi minha semana?']) expect(findGuide(question)).toBeUndefined()
    expect(findGuide('Como criar um hábito?')?.path).toBe('/habits')
    expect(findGuide('Qual a diferença entre tarefas e metas?')?.path).toBe('/guide')
  })
})
