import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ generate: vi.fn(), config: { GEMINI_API_KEY: 'test-placeholder', GEMINI_MODEL: 'test-model' } }))
vi.mock('@google/genai', () => ({ GoogleGenAI: class { models = { generateContent: mocks.generate } } }))
vi.mock('../config/env.js', () => ({ env: mocks.config }))
import { classifySafeQuery, interpretNaturalRequest } from '../intelligence/providers/gemini.provider.js'
import { projectSafeQuery, type SafeQuery } from '../intelligence/context/safe-query.js'

beforeEach(() => mocks.generate.mockReset())
describe('Gateway Gemini', () => {
  it('envia sinais fixos e rejeita domínio inventado pelo modelo', async () => {
    mocks.generate.mockResolvedValue({ text: JSON.stringify({ domains: ['finance','calendar'], confidence: 0.9 }) })
    const result = await classifySafeQuery(projectSafeQuery('Finanças de Maria: R$ 1.000, CPF 123.456.789-01 e treinos'))
    expect(result).toEqual(['finance'])
    const sent = mocks.generate.mock.calls[0]![0].contents
    expect(sent).not.toMatch(/Maria|1\.000|123\.456|CPF/)
    expect(sent).toContain('"domains":["finance","workout"]')
  })
  it('reuse generic classification without transmitting another question', async () => {
    const result = await classifySafeQuery(projectSafeQuery('finanças e treinos'))
    expect(result).toEqual(['finance'])
    expect(mocks.generate).not.toHaveBeenCalled()
  })
  it('rejeita entradas não previstas antes de chamar API', async () => {
    expect(await classifySafeQuery({ domains: ['nome pessoal'], period: 'today', overview: false } as unknown as SafeQuery)).toBeNull()
    expect(mocks.generate).not.toHaveBeenCalled()
  })
  it('não envia texto de usuário sem consentimento explícito',async()=>{
    expect(await interpretNaturalRequest('Meu pedido particular',false)).toBeNull()
    expect(mocks.generate).not.toHaveBeenCalled()
  })
  it('valida intenção estruturada e envia apenas a mensagem autorizada',async()=>{
    mocks.generate.mockResolvedValue({text:JSON.stringify({kind:'reading_rule',pages:10,taskTitle:'20 flexões',confidence:0.98})})
    expect(await interpretNaturalRequest('A cada 10 páginas vou fazer 20 flexões',true)).toEqual({kind:'reading_rule',pages:10,taskTitle:'20 flexões',confidence:0.98})
    expect(mocks.generate.mock.calls[0]![0].contents).toBe(JSON.stringify({request:'A cada 10 páginas vou fazer 20 flexões'}))
  })
  it('resposta malformada falha de forma segura e aciona cooldown', async () => {
    mocks.generate.mockResolvedValue({ text: '{malformed-json' })
    const query = projectSafeQuery('finanças e tarefas')
    expect(await classifySafeQuery(query)).toBeNull()
    expect(await classifySafeQuery(query)).toBeNull()
    expect(mocks.generate).toHaveBeenCalledTimes(1)
  })
})

