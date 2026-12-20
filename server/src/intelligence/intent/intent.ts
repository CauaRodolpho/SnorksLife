import { z } from 'zod'
import { normalizeQuestion } from '../context/safe-query.js'
export const readingRuleSchema = z.object({pages:z.number().int().min(1).max(500),taskTitle:z.string().trim().min(2).max(120)}).strict()
export type ReadingRuleInput = z.infer<typeof readingRuleSchema>
export function normalizeIntent(input:string){
  return normalizeQuestion(input).replace(/\b(?:pagian|pagians|paginas|paginhas|pagina|pgs|pg)\b/g,'paginas')
    .replace(/\bflex(?:ao|oes|aoes)\b/g,'flexões').replace(/\bmin\b(?=\s+(?:quando|a cada))/g,'mim')
    .replace(/\b(?:pra|pro)\b/g,'para')
}
export function isConditionalRequest(input:string){
  const q=normalizeIntent(input)
  return /\b(?:quando|sempre que|toda vez que|a cada|assim que|se eu)\b/.test(q)
    && /\b(?:ler|leio|leitura|paginas|estudar|treinar|terminar|concluir|gastar|receber|completar|beber|fizer)\b/.test(q)
    && (/\b(?:fazer|faco|fac[ao]|criar|crie|lembre|vou|quero|queria|entao|monte|monta|adicionar|adicione|gere)\b/.test(q)||/^(?:quando|sempre que|toda vez que|a cada|assim que|se eu)\b/.test(q))
    && !/^\s*(?:como|por que|porque|o que acontece)\b/.test(q)
}
const words:Record<string,number>={uma:1,um:1,duas:2,dois:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,quinze:15,vinte:20,trinta:30,cinquenta:50,cem:100}
export function parseReadingRule(input:string):ReadingRuleInput|null{
  if(!isConditionalRequest(input))return null
  const q=normalizeIntent(input)
  if(/\b(?:nao|nunca|apenas uma vez|uma unica vez|talvez)\b/.test(q))return null
  const m=q.match(/\b(?:quando|sempre que|toda vez que|assim que|se eu|a cada)\s+(?:(?:eu\s+)?(?:ler|leio)\s+)?(\d+|[a-z]+)\s+paginas(?:\s+lidas)?\s*[,;:]?\s*(?:entao\s+)?(?:eu\s+)?(?:vou\s+|quero\s+)?(?:fazer|faco|faca|criar(?:\s+uma tarefa(?: para)?)?|crie(?:\s+uma tarefa(?: para)?)?|me lembre de)\s+(.+)$/)
  if(!m)return null
  const pages=Number(m[1])||words[m[1]!]
  const taskTitle=m[2]!.replace(/[.!?]+$/,'').trim()
  if(/\b(?:e depois|e crie|e registre|se |quando )\b/.test(taskTitle))return null
  const parsed=readingRuleSchema.safeParse({pages,taskTitle:taskTitle.charAt(0).toUpperCase()+taskTitle.slice(1)})
  return parsed.success?parsed.data:null
}
export function ruleProgress(remainder:number,pages:number,threshold:number){
  const total=remainder+pages
  return {cycles:Math.floor(total/threshold),remainder:total%threshold}
}
export function canonicalAction(input:string){
  const stripped=input.replace(/^(?:eu\s+)?(?:quero que (?:voc[eê]|vc|c[eê])\s+|quero\s+|voc[eê] consegue\s+|vc consegue\s+|me ajuda a\s+)(criar|crie|cria|adicionar|adicione|adiciona|registrar|registre|registra|agendar|agende|agenda)\b/i, '$1')
  if(stripped===input&&/^agenda\b/i.test(stripped)&&!/^agenda\s+(?:um\s+)?(?:evento|compromisso)\b/i.test(stripped))return stripped
  return stripped.replace(/^(cria|adiciona|registra|agenda)\b/i,verb=>({cria:'crie',adiciona:'adicione',registra:'registre',agenda:'agende'}[verb.toLowerCase()]??verb))
}

// Accept a brief activity as a follow-up only to the immediately preceding
// conditional clarification within the same authenticated conversation.
export function isConditionalFollowup(input:string){
  const q=normalizeQuestion(input)
  return /^(?:fazer|vou fazer|criar uma tarefa para|me lembre de)\s+.{2,100}$/.test(q)||/^\d{1,3}\s+(?:flexao|flexoes|agachamentos?|abdominais?|minutos?|exercicios?)\b/.test(q)
}
export function resolveConditionalFollowup(input:string,prior:string|null){
  if(!prior||!isConditionalFollowup(input)||!isConditionalRequest(prior)||parseReadingRule(prior))return input
  const activity=/^(?:fazer|vou fazer|criar uma tarefa para|me lembre de)\b/i.test(input)?input:'vou fazer '+input
  return prior.replace(/[.!?]+$/,'')+' '+activity
}
