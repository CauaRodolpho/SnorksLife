import { normalizeQuestion, projectSafeQuery } from '../context/safe-query.js'

export const defaultConversation = 'default'
export function isFollowup(question: string) {
  return /^e\s+(?:(?:n[oa]|nest[ea]|est[ea]|hoje|ontem|amanha|ness[ea])\b|(?:nos|nas)\b)/.test(normalizeQuestion(question))
}

const prompts = {finance:'Finanças',workout:'Treinos',habit:'Hábitos',task:'Tarefas',goal:'Metas',nutrition:'Nutrição',calendar:'Agenda',library:'Biblioteca',productivity:'Produtividade'} as const

export function resolveFollowup(question: string, previous: string | null) {
  if (!previous || !isFollowup(question) || projectSafeQuery(question).domains.length) return question
  const domains = projectSafeQuery(previous).domains
  if (!domains.length) return question
  const q = normalizeQuestion(previous)
  if (domains.length===1 && domains[0]==='finance') {
    if (/gastei|despesas|gastos/.test(q)) return 'Quanto gastei ' + question.replace(/^e\s+/i,'')
    if (/recebi|receitas|entradas/.test(q)) return 'Quanto recebi ' + question.replace(/^e\s+/i,'')
  }
  return domains.map(domain => prompts[domain]).join(' e ') + ' ' + question.replace(/^e\s+/i,'')
}
