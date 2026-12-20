import { beforeEach, describe, expect, it, vi } from 'vitest'
const mocks = vi.hoisted(() => ({ generate: vi.fn(), config: { GEMINI_API_KEY: 'test-placeholder', GEMINI_MODEL: 'test-model' } }))
vi.mock('@google/genai', () => ({ Type:{OBJECT:'OBJECT',ARRAY:'ARRAY',STRING:'STRING',NUMBER:'NUMBER'},FunctionCallingConfigMode:{ANY:'ANY'},GoogleGenAI: class { models = { generateContent: mocks.generate } } }))
vi.mock('../config/env.js', () => ({ env: mocks.config }))
import { classifySafeQuery, generatePublicReply } from '../intelligence/providers/gemini.provider.js'
import { projectSafeQuery, type SafeQuery } from '../intelligence/context/safe-query.js'

beforeEach(() => mocks.generate.mockReset())
describe('Gateway Gemini', () => {
  it('envia sinais fixos e rejeita domínio inventado pelo modelo', async () => {
    mocks.generate.mockResolvedValue({ functionCalls:[{name:'select_modules',args:{domains:['finance','calendar'],confidence:0.9}}] })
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
  it('rejeita texto arbitrário antes da API',async()=>{
    expect(await generatePublicReply({style:'explain',topic:'Nome particular'} as never)).toBeNull()
    expect(mocks.generate).not.toHaveBeenCalled()
  })
  it('gera resposta natural somente sobre tópico público',async()=>{
    mocks.generate.mockResolvedValue({text:'React é uma biblioteca.'})
    expect(await generatePublicReply({style:'explain',topic:'React'})).toBe('React é uma biblioteca.')
    expect(mocks.generate.mock.calls[0]![0].contents).toBe(JSON.stringify({style:'explain',topic:'React'}))
  })
  it('falha sem executar ferramenta ou inventar dado',async()=>{
    mocks.generate.mockResolvedValue({functionCalls:[{name:'delete_account',args:{}}]})
    expect(await classifySafeQuery(projectSafeQuery('finanças e tarefas'))).toBeNull()
  })
})
