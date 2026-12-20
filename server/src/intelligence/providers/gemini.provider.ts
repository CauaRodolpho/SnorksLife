import { GoogleGenAI, Type, FunctionCallingConfigMode } from '@google/genai'
import { RequestBudget } from './request-budget.js'
import { z } from 'zod'
import { env } from '../../config/env.js'
import { publicTopics, publicStyles, type PublicPrompt } from '../orchestrator/conversation-intent.js'
import { domainNames, type SafeQuery } from '../context/safe-query.js'

// Only validated, fixed public signals leave the backend.
const safeQuerySchema = z.object({
  domains: z.array(z.enum(domainNames)).max(domainNames.length),
  period: z.enum(['today','week','month','unspecified']),
  overview: z.boolean(),
}).strict()
const resultSchema = z.object({
  domains: z.array(z.enum(domainNames)).max(domainNames.length),
  confidence: z.number().min(0).max(1),
}).strict()

let client: GoogleGenAI | null = null
let blockedUntil = 0
const budget = new RequestBudget(env.GEMINI_MAX_REQUESTS_PER_MINUTE ?? 5, env.GEMINI_MAX_REQUESTS_PER_DAY ?? 100)
const cache = new Map<string, { domains: SafeQuery['domains']; expires: number }>()

export function getGeminiStatus() {
  const enabled = Boolean(env.GEMINI_API_KEY)
  return { enabled, provider: enabled ? 'gemini' as const : null, model: enabled ? env.GEMINI_MODEL : null, strategy: 'local-first' as const, privacy: 'public-only' as const }
}

export async function classifySafeQuery(query: SafeQuery) {
  const parsed = safeQuerySchema.safeParse(query)
  if (!parsed.success || !env.GEMINI_API_KEY || !parsed.data.domains.length) return null
  const now = Date.now()
  const key = JSON.stringify({ ...parsed.data, domains: [...parsed.data.domains].sort() })
  const cached = cache.get(key)
  if (cached && cached.expires > now) return [...cached.domains]
  if (cached) cache.delete(key)
  if (now < blockedUntil || !budget.acquire(now)) return null
  try {
    client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY, httpOptions: { timeout: 8_000 } })
    const response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: 'Selecione as categorias de consulta pertinentes aos sinais genéricos abaixo. Não responda ao usuário, não solicite dados e não invente categorias. Sinais: ' + JSON.stringify(parsed.data),
      config: {
        tools: [{functionDeclarations:[{name:'select_modules',description:'Prioriza módulos já solicitados',parameters:{type:Type.OBJECT,properties:{domains:{type:Type.ARRAY,items:{type:Type.STRING,enum:[...domainNames]}},confidence:{type:Type.NUMBER}},required:['domains','confidence']}}]}],
        toolConfig: {functionCallingConfig:{mode:FunctionCallingConfigMode.ANY,allowedFunctionNames:['select_modules']}},
        maxOutputTokens: 1024,
      },
    })
    const call = response.functionCalls?.[0]
    if (response.functionCalls?.length !== 1 || call?.name !== 'select_modules') return null
    const result = resultSchema.safeParse(call.args)
    if (!result.success || result.data.confidence < 0.65) return null
    // The model may narrow a projected category but may never introduce one.
    const allowed = new Set(parsed.data.domains)
    const domains = [...new Set(result.data.domains)].filter(domain => allowed.has(domain))
    if (domains.length) {
      if (cache.size >= 100) cache.delete(cache.keys().next().value!)
      cache.set(key, { domains, expires: now + 300_000 })
    }
    return domains
  } catch (error) {
    // Avoid cascades when the provider is unavailable or quota is exhausted.
    blockedUntil = Date.now() + 30_000
    console.warn('[intelligence] provider unavailable', { type: error instanceof Error ? error.name : 'UnknownError' })
    return null
  }
}


// The provider can generate natural responses but never sees arbitrary user text or records.
const publicSchema = z.object({style:z.enum(publicStyles),topic:z.enum(publicTopics).nullable()}).strict()
export async function generatePublicReply(prompt:PublicPrompt):Promise<string|null>{
  const parsed=publicSchema.safeParse(prompt)
  if(!parsed.success||!env.GEMINI_API_KEY||Date.now()<blockedUntil||!budget.acquire())return null
  const {style,topic}=parsed.data
  if ((['greeting','thanks','farewell'].includes(style)) !== (topic===null)) return null
  try{
    client ??= new GoogleGenAI({apiKey:env.GEMINI_API_KEY,httpOptions:{timeout:8_000}})
    const response=await client.models.generateContent({
      model:env.GEMINI_MODEL,
      contents:JSON.stringify({style,topic}),
      config:{systemInstruction:'Você é o assistente SnorksLife. Responda naturalmente em português brasileiro, amigável e breve. Para greeting, thanks e farewell, apenas converse, sem sugerir módulos ou dados. Para explain, example e learn, responda sobre o tópico público informado. Você não tem acesso a registros pessoais, não deve inventá-los nem afirmar que realizou ações. Não dê aconselhamento financeiro, médico ou nutricional individualizado.',maxOutputTokens:1024},
    })
    return response.text?.trim().slice(0,4000)||null
  }catch(error){
    blockedUntil=Date.now()+30_000
    console.warn('[intelligence] public chat unavailable',{type:error instanceof Error?error.name:'UnknownError'})
    return null
  }
}
