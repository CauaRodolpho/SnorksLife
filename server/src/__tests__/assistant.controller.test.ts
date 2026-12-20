import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Request, Response } from 'express'

const mocks = vi.hoisted(() => ({
  answer: vi.fn(), action: vi.fn(), automation: vi.fn(), message: vi.fn(), tools: vi.fn(), interpret: vi.fn(),
}))
vi.mock('../intelligence/providers/gemini.provider.js',()=>({generatePublicReply:vi.fn()}))
vi.mock('../intelligence/intent/reading-rules.service.js',()=>({prepareReadingRule:vi.fn().mockResolvedValue({id:'reading-rule'}),executeReadingRule:vi.fn()}))
vi.mock('../config/prisma.js', () => ({ prisma: { assistantMessage: { create: mocks.message, findMany: vi.fn(async()=>[]) } } }))
vi.mock('../services/assistant.service.js', () => ({ answerAssistant: mocks.answer }))
vi.mock('../services/assistant-ai.service.js', () => ({ getAssistantAiStatus: vi.fn(), interpretAssistantQuestion: mocks.interpret }))
vi.mock('../services/assistant-tool-router.service.js', () => ({ routeWithGeminiTools: mocks.tools }))
vi.mock('../services/assistant-actions.service.js', () => ({ detectActionProposal: mocks.action, cancelProposal: vi.fn(), executeProposal: vi.fn() }))
vi.mock('../services/assistant-automation.service.js', () => ({ detectAutomationProposal: mocks.automation, executeAutomationProposal: vi.fn() }))
vi.mock('../intelligence/agents/finance.agent.js', () => ({ financeAgent: vi.fn().mockResolvedValue(null) }))
vi.mock('../intelligence/agents/fitness.agent.js', () => ({ fitnessAgent: vi.fn() }))
vi.mock('../intelligence/agents/nutrition.agent.js', () => ({ nutritionAgent: vi.fn() }))
vi.mock('../intelligence/agents/library.agent.js', () => ({ libraryAgent: vi.fn() }))
vi.mock('../intelligence/agents/productivity.agent.js', () => ({ productivityAgent: vi.fn() }))
vi.mock('../intelligence/planning/plan.service.js', () => ({ planDay: vi.fn(), isPlanningRequest: vi.fn().mockReturnValue(false) }))
import { generatePublicReply } from '../intelligence/providers/gemini.provider.js'
import { askAssistant } from '../controllers/assistant.controller.js'

beforeEach(() => {
  vi.resetAllMocks()
  mocks.message.mockResolvedValue({ id: 'message' })
  mocks.answer.mockResolvedValue({ intent: 'finance.balance', answer: 'Saldo calculado', evidence: [], suggestions: [] })
  mocks.automation.mockResolvedValue(null)
  mocks.action.mockResolvedValue({ id: 'proposal' })
})
describe('assistant local-first', () => {
  it.each(['Como criar um hábito?', 'Onde registrar água?', 'Como começar no SnorksLife?', 'Qual a diferença entre tarefas e metas?'])('explica o app sem propor alterações: %s', async question => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question } } as unknown as Request, res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ intent: 'app.help', source: 'deterministic', evidence: expect.arrayContaining([expect.objectContaining({ path: expect.any(String) })]) }))
    expect(mocks.action).not.toHaveBeenCalled()
    expect(mocks.automation).not.toHaveBeenCalled()
    expect(mocks.tools).not.toHaveBeenCalled()
    expect(mocks.interpret).not.toHaveBeenCalled()
  })
  it('não consulta a estante para pedido de automação com erros de digitação',async()=>{
    const res={json:vi.fn()} as unknown as Response
    await askAssistant({userId:'user',body:{question:'quero que voce monte um noegocio para min quando eu ler 10 pagian eu vou fazer 20 flexão'}} as unknown as Request,res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({intent:'automation.reading.preview'}))
    expect(mocks.answer).not.toHaveBeenCalled()
  })
  it.each(['salve mn','eai mn','oi','valeu','fala mano'])('conversa sem acessar nenhum módulo: %s',async question=>{
    vi.mocked(generatePublicReply).mockResolvedValue('Fala, mano!')
    const res={json:vi.fn()} as unknown as Response
    await askAssistant({userId:'user',body:{question}} as unknown as Request,res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({intent:'conversation.public',source:'gemini-chat',evidence:[]}))
    expect(mocks.answer).not.toHaveBeenCalled()
    expect(mocks.tools).not.toHaveBeenCalled()
  })
  it.each(['gosto de ler livros','dinheiro','estou pensando em treinos','oi Maria, meu CPF é 123'])('não força consulta nem envia texto: %s',async question=>{
    const res={json:vi.fn()} as unknown as Response
    await askAssistant({userId:'user',body:{question,allowGeminiText:true}} as unknown as Request,res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({intent:'conversation.clarify'}))
    expect(generatePublicReply).not.toHaveBeenCalled()
    expect(mocks.answer).not.toHaveBeenCalled()
    expect(mocks.tools).not.toHaveBeenCalled()
  })
  it('responde pergunta pública com projeção fixa',async()=>{
    vi.mocked(generatePublicReply).mockResolvedValue('React é uma biblioteca.')
    const res={json:vi.fn()} as unknown as Response
    await askAssistant({userId:'user',body:{question:'O que é React?'}} as unknown as Request,res)
    expect(generatePublicReply).toHaveBeenCalledWith({style:'explain',topic:'React'})
    expect(mocks.answer).not.toHaveBeenCalled()
  })
  it('faz consulta explícita de contas por linguagem informal',async()=>{
    const res={json:vi.fn()} as unknown as Response
    await askAssistant({userId:'user',body:{question:'me diz como andam as contas'}} as unknown as Request,res)
    expect(mocks.tools).toHaveBeenCalledWith('user','Resumo finanças semana')
    expect(generatePublicReply).not.toHaveBeenCalled()
  })
  it('pergunta sobre a semana continua consultando os dados', async () => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Como foi minha semana no geral?' } } as unknown as Request, res)
    expect(mocks.tools).toHaveBeenCalledOnce()
    expect(mocks.answer).toHaveBeenCalledOnce()
    expect(res.json).not.toHaveBeenCalledWith(expect.objectContaining({ intent: 'app.help' }))
  })
  it('responde consulta conhecida sem chamar detectores ou Gemini', async () => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Qual é meu saldo?' } } as unknown as Request, res)
    expect(mocks.answer).toHaveBeenCalledOnce()
    expect(mocks.action).not.toHaveBeenCalled()
    expect(mocks.automation).not.toHaveBeenCalled()
    expect(mocks.tools).not.toHaveBeenCalled()
    expect(mocks.interpret).not.toHaveBeenCalled()
  })
  it('não envia comandos desconhecidos ao provedor', async () => {
    mocks.action.mockResolvedValue(null)
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Registre uma operação desconhecida' } } as unknown as Request, res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ intent: 'action.clarify' }))
    expect(mocks.tools).not.toHaveBeenCalled()
    expect(mocks.answer).not.toHaveBeenCalled()
  })
  it('não apresenta o mês atual como se fosse o anterior', async () => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Quanto gastei no mês passado?' } } as unknown as Request, res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ intent: 'query.clarify' }))
    expect(mocks.answer).not.toHaveBeenCalled()
    expect(mocks.tools).not.toHaveBeenCalled()
  })
  it('pedido explícito de tarefa continua propondo confirmação', async () => {
    const res = { json: vi.fn() } as unknown as Response
    await askAssistant({ userId: 'user', body: { question: 'Crie uma tarefa para conferir meu saldo' } } as unknown as Request, res)
    expect(mocks.action).toHaveBeenCalledOnce()
    expect(mocks.automation).not.toHaveBeenCalled()
    expect(mocks.answer).not.toHaveBeenCalled()
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ actionProposal: { id: 'proposal' } }))
  })
})


