import { useState } from 'react'
import { Link } from 'react-router'
import { Check, Repeat2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { toggleHabit } from '@/features/habits/habit.service'
import type { DashboardHabit } from './dashboard.types'

export function TodayRoutineCard({ habits, onRefresh }: { habits: DashboardHabit[]; onRefresh: () => Promise<void> }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const weekday = new Date().getDay()
  const visible = habits.filter(habit => habit.frequency !== 'weekdays' || (weekday !== 0 && weekday !== 6))
  const completed = visible.filter(habit => habit.completed).length
  async function mark(id: string) {
    if (busy) return
    setBusy(id); setError('')
    try { await toggleHabit(id); await onRefresh() }
    catch(e) { setError(e instanceof Error ? e.message : 'Não foi possível atualizar. Confira seus registros antes de repetir.') }
    finally { setBusy(null) }
  }
  return <Card className="p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="flex items-center gap-2 font-bold"><Repeat2 size={19} className="text-app-primary"/>Minha rotina de hoje</h2><p className="mt-1 text-sm text-app-muted">Um passo de cada vez. Marque apenas o que você já fez.</p></div><Link to="/habits" className="inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Ver todos os hábitos →</Link></div>
    {visible.length ? <><p className="mt-3 text-xs text-app-muted">{completed} de {visible.length} hábitos exibidos marcados hoje. A lista mostra até 8 hábitos ativos; metas semanais podem ser feitas nos dias que você escolher.</p><div className="mt-3 space-y-2">{visible.map(habit => <div key={habit.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-app-border p-3"><div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{habit.name}</p><p className="mt-1 text-xs text-app-muted">{habit.frequency === 'weekly' ? `Meta: ${habit.targetPerWeek} vezes na semana` : habit.frequency === 'weekdays' ? 'Dias úteis' : 'Todos os dias'}</p></div><button disabled={Boolean(busy)} onClick={() => void mark(habit.id)} aria-label={`${habit.completed ? 'Desfazer conclusão' : 'Marcar como feito'}: ${habit.name}`} className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3 text-sm font-semibold disabled:opacity-50 ${habit.completed ? 'border-app-border text-app-muted' : 'border-app-primary bg-app-primary text-white'}`}><Check size={17}/>{busy === habit.id ? 'Salvando...' : habit.completed ? 'Desfazer' : 'Já fiz hoje'}</button></div>)}</div></> : <div className="mt-4 rounded-xl border border-dashed border-app-border p-4"><p className="text-sm text-app-muted">Nenhum hábito diário para mostrar agora. Experimente um exemplo ou monte sua rotina.</p><Link to="/habits?suggestion=water" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Escolher meu primeiro hábito →</Link></div>}
    {error && <p role="alert" className="mt-3 text-sm text-app-danger">{error}</p>}
  </Card>
}
