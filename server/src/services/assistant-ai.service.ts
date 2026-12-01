import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import { env } from '../config/env.js'

const intentSchema = z.enum([
  'finance.month.expenses',
  'finance.month.income',
  'finance.balance',
  'workouts.month',
  'workouts.last',
  'habits.today',
  'today.overview',
  'tasks.overdue',
  'goals.active',
  'nutrition.today',
  'calendar.upcoming',
  'unknown',
])

export type AssistantIntent = z.infer<typeof intentSchema>

const canonicalQuestion: Record<Exclude<AssistantIntent,'unknown'>,string> = {
  'finance.month.expenses':'Quanto gastei este mês?',
  'finance.month.income':'Quanto recebi este mês?',
  'finance.balance':'Qual é meu saldo?',
  'workouts.month':'Quantas vezes treinei este mês?',
  'workouts.last':'Qual foi meu último treino?',
  'habits.today':'Quais hábitos estão pendentes?',
  'today.overview':'O que tenho para hoje?',
  'tasks.overdue':'Quais tarefas estão atrasadas?',
  'goals.active':'Quais metas estão em andamento?',
  'nutrition.today':'Como está minha nutrição hoje?',
  'calendar.upcoming':'Quais são meus próximos compromissos?',
}

let client: GoogleGenAI | null = null

function getClient() {
  if (!env.GEMINI_API_KEY) return null
  client ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY, httpOptions: { timeout: 10_000 } })
  return client
}

export function getAssistantAiStatus() {
  return {
    enabled: Boolean(env.GEMINI_API_KEY),
    provider: env.GEMINI_API_KEY ? 'gemini' : null,
    model: env.GEMINI_API_KEY ? env.GEMINI_MODEL : null,
    strategy: 'local-first',
  }
}

export async function interpretAssistantQuestion(question:string) {
  const ai=getClient()
  if(!ai) return null

  try {
    const response=await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: [
        'Classifique a pergunta do usuário em UMA intenção permitida do LifeTracker.',
        'Não responda a pergunta e não calcule dados.',
        'Interprete linguagem informal, abreviações e sinônimos em português do Brasil.',
        'Se a pergunta exigir algo fora da lista disponível, use unknown.',
        '',
        `Pergunta: ${question}`,
      ].join('\n'),
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: {
              type: 'object',
              properties: {
                intent: {
                  type: 'string',
                  enum: intentSchema.options,
                },
                confidence: {
                  type: 'number',
                  minimum: 0,
                  maximum: 1,
                },
              },
              required: ['intent','confidence'],
              additionalProperties: false,
        },
      },
    })

    if(!response.text) return null
    const parsed=z.object({
      intent:intentSchema,
      confidence:z.number().min(0).max(1),
    }).parse(JSON.parse(response.text))

    if(parsed.confidence<0.55 || parsed.intent==='unknown') {
      return {intent:'unknown' as const,confidence:parsed.confidence,canonicalQuestion:null}
    }

    return {
      intent:parsed.intent,
      confidence:parsed.confidence,
      canonicalQuestion:canonicalQuestion[parsed.intent as Exclude<AssistantIntent,'unknown'>],
    }
  } catch(error) {
    console.error('[assistant-gemini] interpretation failed', {type:error instanceof Error?error.name:'UnknownError'})
    return null
  }
}
