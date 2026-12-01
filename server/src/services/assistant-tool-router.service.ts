import { GoogleGenAI } from '@google/genai'
import { env } from '../config/env.js'
import { composeToolAnswer, runAssistantTool, type ToolName, type ToolResult } from './assistant-tools.service.js'

let client:GoogleGenAI|null=null
function getClient(){
  if(!env.GEMINI_API_KEY)return null
  client??=new GoogleGenAI({apiKey:env.GEMINI_API_KEY,httpOptions:{timeout:10_000}})
  return client
}

const periodParameters={
  type:'object',
  properties:{
    days:{type:'number',description:'Número de dias a analisar. Use 7 por padrão, 30 para mês ou quando o usuário pedir algo recente mais amplo.'},
  },
}

const tools=[
  {type:'function',name:'get_finance_summary',description:'Consulta receitas, despesas e resultado financeiro real do usuário.',parameters:periodParameters},
  {type:'function',name:'get_workout_summary',description:'Consulta frequência e volume básico de treinos registrados.',parameters:periodParameters},
  {type:'function',name:'get_habit_summary',description:'Consulta hábitos ativos, conclusões e consistência registrada.',parameters:periodParameters},
  {type:'function',name:'get_task_summary',description:'Consulta tarefas criadas, concluídas, abertas e atrasadas.',parameters:periodParameters},
  {type:'function',name:'get_goal_summary',description:'Consulta metas ativas, progresso médio e metas concluídas.',parameters:periodParameters},
  {type:'function',name:'get_nutrition_summary',description:'Consulta registros de refeições, calorias, proteína e hidratação.',parameters:periodParameters},
  {type:'function',name:'get_calendar_summary',description:'Consulta próximos compromissos do calendário.',parameters:periodParameters},
] as const

export async function routeWithGeminiTools(userId:string,question:string){
  const ai=getClient()
  if(!ai)return null

  try{
    const interaction=await ai.interactions.create({
      model:env.GEMINI_MODEL,
      input:[
        'Você é o roteador de ferramentas do LifeTracker.',
        'Escolha somente as funções necessárias para responder a pergunta.',
        'Você pode chamar várias funções em paralelo quando a pergunta combinar áreas.',
        'Nunca invente números. Não responda com números por conta própria.',
        'Para "semana", use days=7. Para "mês", use days=30. Quando não houver período, prefira 7.',
        'Se nenhuma função ajudar, não chame ferramentas.',
        '',
        `Pergunta: ${question}`,
      ].join('\n'),
      tools:[...tools],
    })

    const calls=(interaction.steps??[])
      .filter((step:any)=>step?.type==='function_call')
      .slice(0,7)
      .map((step:any)=>({
        name:String(step.name) as ToolName,
        args:(step.arguments??{}) as Record<string,unknown>,
      }))
      .filter(call=>tools.some(tool=>tool.name===call.name))

    if(calls.length===0)return null

    // Remove chamadas duplicadas do mesmo tool; uma chamada por área é suficiente nesta fase.
    const unique=[...new Map(calls.map(call=>[call.name,call])).values()]
    const results:ToolResult[]=[]
    for(const call of unique){
      results.push(await runAssistantTool(userId,call.name,call.args))
    }

    const requestedDays=unique
      .map(call=>typeof call.args.days==='number'?Math.max(1,Math.min(Math.trunc(call.args.days),90)):7)
      .sort((a,b)=>b-a)[0]??7
    const combined=composeToolAnswer(results,requestedDays)

    return {
      answer:combined.answer,
      evidence:combined.evidence,
      intent:'tools.combined',
      suggestions:['Como foi minha semana no geral?','Como estão minhas finanças e tarefas?','Compare meus treinos e hábitos desta semana.'],
      source:'gemini-tools' as const,
      tools:unique.map(call=>call.name),
    }
  }catch(error){
    console.error('[assistant-tools] Gemini function calling failed',{type:error instanceof Error?error.name:'UnknownError'})
    return null
  }
}
