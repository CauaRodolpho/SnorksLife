import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'

const mocks = vi.hoisted(() => ({
  answer: vi.fn(), action: vi.fn(), automation: vi.fn(), message: vi.fn(), tools: vi.fn(), interpret: vi.fn(),
}))
vi.mock('../config/prisma.js', () => ({ prisma: { assistantMessage: { create: mocks.message } } }))
vi.mock('../services/assistant.service.js', () => ({ answerAssistant: mocks.answer }))
vi.mock('../services/assistant-ai.service.js', () => ({ getAssistantAiStatus: vi.fn(), interpretAssistantQuestion: mocks.interpret }))
vi.mock('../services/assistant-tool-router.service.js', () => ({ routeWithGeminiTools: mocks.tools }))
vi.mock('../services/assistant-actions.service.js', () => ({ detectActionProposal: mocks.action, cancelProposal: vi.fn(), executeProposal: vi.fn() }))
vi.mock('../services/assistant-automation.service.js', () => ({ detectAutomationProposal: mocks.automation, executeAutomationProposal: vi.fn() }))
import { askAssistant } from '../controllers/assistant.controller.js'

beforeEach(() => {
  vi.resetAllMocks()
  mocks.message.mockResolvedValue({ id: 'message' })
  mocks.answer.mockResolvedValue({ intent: 'finance.balance', answer: 'Saldo calculado', evidence: [], suggestions: [] })
  mocks.automation.mockResolvedValue(null)
  mocks.action.mockResolvedValue({ id: 'proposal' })
})
describe('assistant local-first', () => {
  it('responde consulta conhecida sem chamar detectores ou Gemini', async () => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Qual é meu saldo?' } } as unknown as Request, res)
    expect(mocks.answer).toHaveBeenCalledOnce()
    expect(mocks.action).not.toHaveBeenCalled()
    expect(mocks.automation).not.toHaveBeenCalled()
    expect(mocks.tools).not.toHaveBeenCalled()
    expect(mocks.interpret).not.toHaveBeenCalled()
  })
  it('pedido explícito de tarefa continua propondo confirmação', async () => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Crie uma tarefa para conferir meu saldo' } } as unknown as Request, res)
    expect(mocks.action).toHaveBeenCalledOnce()
    expect(mocks.answer).not.toHaveBeenCalled()
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ actionProposal: { id: 'proposal' } }))
  })
})
