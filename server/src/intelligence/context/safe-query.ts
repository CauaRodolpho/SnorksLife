// No free-form text is ever returned by this projection. Each value is a fixed
// vocabulary item, not a substring, name, date, amount, or record from the user.
export const domainNames = ['finance','workout','habit','task','goal','nutrition','calendar','library','productivity'] as const
export type Domain = typeof domainNames[number]
export type QueryPeriod = 'today' | 'week' | 'month' | 'unspecified'
export type SafeQuery = { domains: Domain[]; period: QueryPeriod; overview: boolean }

export function normalizeQuestion(input: string) {
  return input.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

const vocabulary: Record<Domain, RegExp> = {
  finance: /\b(financas?|financeir[oa]s?|dinheiro|saldo|gastos?|despesas?|receitas?|movimentacoes|orcamentos?|paguei|gastei|recebi)\b/,
  workout: /\b(treinos?|treinei|academia|exercicios?|cargas?|musculacao|cardio|fichas?|series|repeticoes|volume)\b/,
  habit: /\b(habitos?|rotina|consistencia)\b/,
  task: /\b(tarefas?|pendencias?|afazeres)\b/,
  goal: /\b(metas?|objetivos?)\b/,
  nutrition: /\b(nutricao|alimentacao|refeicoes|agua|hidratacao|calorias|proteina)\b/,
  productivity: /\b(produtividade|foco|estudos?|estudei|pomodoro)\b/,
  library: /\b(livros?|biblioteca|estante|leitura|ler|audiolivros?)\b/,
  calendar: /\b(agenda|calendario|eventos?|compromissos?)\b/,
}

export function projectSafeQuery(input: string): SafeQuery {
  const q = normalizeQuestion(input)
  const domains = domainNames.filter(domain => vocabulary[domain].test(q))
  const period = /\b(hoje|dia de hoje)\b/.test(q) ? 'today' : /\b(mes|mensal)\b/.test(q) ? 'month' : /\b(semana|semanal)\b/.test(q) ? 'week' : 'unspecified'
  const overview = /\b(resumo|visao geral|no geral|balanco|panorama)\b/.test(q) || /como (foi|esta|estou).*\b(semana|mes)\b/.test(q)
  return { domains, period, overview }
}

export function hasUnsupportedPeriod(input: string) {
  return /\b(mes passado|semana passada|ano passado|ano inteiro|ontem|anteontem|compare|comparar|comparacao|em relacao|mes anterior|semana anterior)\b/.test(normalizeQuestion(input))
}

export function isExplicitAction(input: string) {
  const q = normalizeQuestion(input)
  return /^(?:por favor,?\s*|voce pode\s+|pode\s+)?(?:crie|criar|adicione|adicionar|registre|registrar|agende|agendar|lembre|lembrar)\b/.test(q)
    || /^(?:tod[oa]s?\s+|diariamente\b|semanalmente\b).*(?:me lembre|crie|adicione|registre)\b/.test(q)
}

export function isRecurringRequest(input: string) {
  return /\b(tod[oa]s?\s+(?:os\s+|as\s+)?(?:dias?|semanas?|segundas?|tercas?|quartas?|quintas?|sextas?|sabados?|domingos?)|diariamente|semanalmente)\b/.test(normalizeQuestion(input))
}

export function isGlobalOverview(input: string) {
  const q=normalizeQuestion(input)
  return /^(?:como (?:foi|esta) (?:a )?(?:minha |meu |o |a )?(?:semana|mes|dia)(?: no geral)?|(?:me de |mostre )?(?:um )?resumo (?:da minha semana|do meu mes|do meu dia|semanal|mensal|diario)|visao geral)[?.!]*$/.test(q)
}

