import { normalizeQuestion, isExplicitAction, isRecurringRequest } from '../context/safe-query.js'

export type LocalCall = { name: string; arguments: Record<string, unknown> }
const command = /^(?:por favor,?\s*|voc[eê] pode\s+|pode\s+)?(?:crie|criar|adicione|adicionar|registre|registrar|agende|agendar)\s+/i
const clean = (s: string) => s.trim().replace(/[.!?]+$/, '').trim().replace(/^["“]|["”]$/g, '').trim()

// Explicit calendar dates: today/tomorrow in the app's current default timezone.
// Do not guess a missing event time or parse an unsupported date.
function dateFor(day: string, hour: number, minute: number, now: Date) {
  if (hour > 23 || minute > 59) return null
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const get = (key: string) => Number(parts.find(part => part.type === key)?.value)
  const date = new Date(Date.UTC(get('year'), get('month') - 1, get('day') + (normalizeQuestion(day) === 'amanha' ? 1 : 0), hour + 3, minute))
  return date.toISOString()
}

function parseTimedTitle(input: string, now: Date) {
  const title = clean(input)
  const match = title.match(/^(.+?)\s+(hoje|amanh[ãa])(?:\s+(?:[àa]s\s+)?(\d{1,2})(?:h(?:(\d{2}))?|:(\d{2})))?$/i)
  if (!match) {
    // Unsupported time/date expressions must not become part of a fake title.
    if (/\b(?:amanh[ãa]|hoje|ontem|segunda|ter[cç]a|quarta|quinta|sexta|s[áa]bado|domingo|pr[oó]xim[oa])\b|\d{1,2}[/ :]\d{2}|\d{1,2}h\b/i.test(title)) return null
    return { title, date: null, timed: false }
  }
  const timed = match[3] !== undefined
  const date = dateFor(match[2]!, timed ? Number(match[3]) : 23, timed ? Number(match[4] ?? match[5] ?? 0) : 59, now)
  return date ? { title: clean(match[1]!), date, timed } : null
}

export function parseLocalActions(question: string, now = new Date()): LocalCall[] {
  if (!isExplicitAction(question) || isRecurringRequest(question)) return []
  const q = clean(question)
  const rest = q.replace(command, '')
  if (rest === q) return []
  const transaction = rest.match(/^R\$\s*(\d+(?:\.\d{3})*(?:,\d{1,2})?)\s+(?:de\s+)?(.+?)\s+como\s+(despesa|receita)(?:\s+(hoje|agora))?$/i)
  if (transaction) {
    const amount = Number(transaction[1]!.replace(/\./g, '').replace(',', '.'))
    if (!Number.isFinite(amount) || amount <= 0) return []
    return [{ name: 'propose_create_financial_transaction', arguments: { type: normalizeQuestion(transaction[3]!) === 'receita' ? 'income' : 'expense', amount, description: clean(transaction[2]!), occurredAt: now.toISOString() } }]
  }
  const task = rest.match(/^(?:uma?\s+)?tarefa(?:\s+para|\s+de)?\s+(.+)$/i)
  if (task) {
    const composite = /\s+e\s+coloque\s+(?:tamb[eé]m\s+)?no\s+calend[áa]rio$/i.test(task[1]!)
    const item = parseTimedTitle(task[1]!.replace(/\s+e\s+coloque\s+(?:tamb[eé]m\s+)?no\s+calend[áa]rio$/i, ''), now)
    if (!item?.title || /\s+e\s+(?:crie|registre|adicione|agende)\b/i.test(item.title) || (composite && !item.timed)) return []
    const calls: LocalCall[] = [{ name: 'propose_create_task', arguments: { title: item.title, dueAt: item.date, priority: 'medium' } }]
    if (composite) calls.push({ name: 'propose_create_calendar_event', arguments: { title: item.title, startsAt: item.date } })
    return calls
  }
  const event = rest.match(/^(?:um\s+)?(?:evento|compromisso)(?:\s+para|\s+de)?\s+(.+)$/i)
  if (event) {
    const item = parseTimedTitle(event[1]!, now)
    if (item?.title && item.timed && !/\s+e\s+(?:crie|registre|adicione|agende)\b/i.test(item.title)) return [{ name: 'propose_create_calendar_event', arguments: { title: item.title, startsAt: item.date } }]
  }
  return []
}

const weekdays = ['domingo','segunda','terca','quarta','quinta','sexta','sabado']
export function parseLocalAutomation(question: string): Record<string, unknown> | null {
  if (!isExplicitAction(question) || !isRecurringRequest(question)) return null
  const match = clean(question).match(/^tod[oa]s?\s+(?:(?:os|as)\s+)?(.+?)\s+[àa]s\s+(\d{1,2})(?:h(?:(\d{2}))?|:(\d{2}))\s+me\s+lembre\s+de\s+(.+)$/i)
  if (!match) return null
  const schedule = normalizeQuestion(match[1]!)
  const hour = Number(match[2]), minute = Number(match[3] ?? match[4] ?? 0)
  if (hour > 23 || minute > 59) return null
  const daily = /^dias?$/.test(schedule)
  const parts = schedule.split(/\s*(?:,|\be\b)\s*/).filter(Boolean).map(day => day.replace(/-feira$/, '').replace(/s$/, ''))
  if (!daily && (!parts.length || parts.some(day => !weekdays.includes(day)))) return null
  const message = clean(match[5]!)
  if (!message) return null
  return { name: 'Lembrete: ' + message, actionType: 'custom_reminder', frequency: daily ? 'daily' : 'weekly', daysOfWeek: daily ? [] : [...new Set(parts.map(day => weekdays.indexOf(day)))], hour, minute, timezone: 'America/Sao_Paulo', payload: { title: message, message, actionPath: '/dashboard' } }
}
