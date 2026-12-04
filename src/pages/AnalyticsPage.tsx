import { WeeklyReview } from '@/features/analytics/WeeklyReview'
import { useEffect, useMemo, useState } from 'react'
import { Activity, CheckCircle2, CircleDollarSign, Dumbbell, Goal, Salad, Target, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { getAnalyticsOverview } from '@/features/analytics/analytics.service'
import type { AnalyticsOverview } from '@/features/analytics/analytics.types'

const money = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
const compact = (value: number) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value)

function Metric({ label, value, hint, icon: Icon }: { label: string; value: string | number; hint: string; icon: typeof Activity }) {
  return <Card className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{label}</p><p className="mt-2 text-2xl font-bold tracking-tight">{value}</p><p className="mt-2 text-xs leading-5 text-app-muted">{hint}</p></div><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={18}/></div></div></Card>
}

function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value))
  return <div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-app-primary transition-all" style={{ width: `${safe}%` }}/></div>
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    try { setLoading(true); setError(''); setData(await getAnalyticsOverview()) }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível carregar seus analytics.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  const activityMax = useMemo(() => data ? Math.max(1, ...data.weekly.map(item => item.workouts + item.habitCompletions + item.tasksCompleted)) : 1, [data])
  if (loading) return <LoadingState />
  if (error || !data) return <ErrorState title="Não foi possível carregar Analytics" description={error || 'Dados indisponíveis.'} onRetry={() => void load()} />

  return <div>
    <WeeklyReview data={data}/>
    <div className="mb-7"><p className="text-sm font-medium text-app-primary">EVOLUÇÃO REAL</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Relatórios</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-app-muted">Uma leitura dos últimos {data.periodDays} dias usando somente informações registradas por você. Nenhum score artificial ou dado fictício é criado.</p></div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Saldo atual" value={money(data.finance.balance)} hint={`${data.finance.transactions30d} movimentação(ões) nos últimos 30 dias`} icon={CircleDollarSign}/>
      <Metric label="Treinos" value={data.workouts.total30d} hint={`${data.workouts.minutes30d} min em ${data.workouts.activeDays30d} dia(s) ativos`} icon={Dumbbell}/>
      <Metric label="Consistência" value={`${data.habits.consistency30d}%`} hint={`${data.habits.completions30d} conclusões de hábitos`} icon={Target}/>
      <Metric label="Tarefas concluídas" value={data.tasks.completed30d} hint={`${data.tasks.open} abertas · ${data.tasks.overdue} atrasadas`} icon={CheckCircle2}/>
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Card className="p-5 sm:p-6"><div className="flex items-start justify-between gap-4"><div><h2 className="font-semibold">Atividade nas últimas 6 semanas</h2><p className="mt-1 text-xs text-app-muted">Soma visual de treinos, hábitos concluídos e tarefas finalizadas.</p></div><Activity size={18} className="text-app-primary"/></div><div className="mt-7 grid h-48 grid-cols-6 items-end gap-2 sm:gap-4">{data.weekly.map(week => { const total=week.workouts+week.habitCompletions+week.tasksCompleted; return <div key={week.from} className="flex h-full min-w-0 flex-col justify-end gap-2"><div className="mx-auto w-full max-w-14 rounded-t-xl bg-app-primary transition-all" style={{height:`${total===0?3:Math.max(10,(total/activityMax)*100)}%`}} title={`${total} atividades`}/><div className="text-center"><p className="text-xs font-semibold">{total}</p><p className="truncate text-[10px] text-app-muted">{week.label}</p></div></div>})}</div></Card>

      <Card className="p-5 sm:p-6"><div className="flex items-start justify-between"><div><h2 className="font-semibold">Financeiro · 30 dias</h2><p className="mt-1 text-xs text-app-muted">Fluxo calculado das movimentações reais.</p></div><TrendingUp size={18} className="text-app-primary"/></div><div className="mt-6 space-y-5"><div><div className="flex justify-between text-sm"><span className="text-app-muted">Entradas</span><strong>{money(data.finance.income30d)}</strong></div></div><div><div className="flex justify-between text-sm"><span className="text-app-muted">Saídas</span><strong>{money(data.finance.expense30d)}</strong></div></div><div className="border-t border-app-border pt-4"><div className="flex items-end justify-between"><span className="text-sm text-app-muted">Resultado do período</span><strong className="text-xl">{money(data.finance.net30d)}</strong></div></div></div></Card>
    </div>

    <div className="mt-6 grid gap-6 lg:grid-cols-3">
      <Card className="p-5"><div className="flex items-center gap-2"><Salad size={18} className="text-app-primary"/><h2 className="font-semibold">Nutrição</h2></div><div className="mt-5 space-y-4 text-sm"><div className="flex justify-between"><span className="text-app-muted">Dias registrados</span><strong>{data.nutrition.trackedDays30d}/30</strong></div><ProgressBar value={(data.nutrition.trackedDays30d/30)*100}/><div className="flex justify-between"><span className="text-app-muted">Refeições</span><strong>{data.nutrition.meals30d}</strong></div><div className="flex justify-between"><span className="text-app-muted">Média kcal / dia registrado</span><strong>{data.nutrition.averageCaloriesTrackedDay}</strong></div><div className="flex justify-between"><span className="text-app-muted">Proteína registrada</span><strong>{compact(data.nutrition.proteinGrams30d)} g</strong></div><div className="flex justify-between"><span className="text-app-muted">Água registrada</span><strong>{compact(data.nutrition.waterMl30d/1000)} L</strong></div></div></Card>

      <Card className="p-5"><div className="flex items-center gap-2"><Dumbbell size={18} className="text-app-primary"/><h2 className="font-semibold">Treinos</h2></div><div className="mt-5 space-y-4 text-sm"><div className="flex justify-between"><span className="text-app-muted">Sessões</span><strong>{data.workouts.total30d}</strong></div><div className="flex justify-between"><span className="text-app-muted">Tempo total</span><strong>{data.workouts.minutes30d} min</strong></div><div className="flex justify-between"><span className="text-app-muted">Dias ativos</span><strong>{data.workouts.activeDays30d}</strong></div><div className="flex justify-between"><span className="text-app-muted">Volume registrado</span><strong>{compact(data.workouts.volumeKg30d)} kg</strong></div></div></Card>

      <Card className="p-5"><div className="flex items-center gap-2"><Goal size={18} className="text-app-primary"/><h2 className="font-semibold">Metas</h2></div><div className="mt-5 space-y-4 text-sm"><div className="flex justify-between"><span className="text-app-muted">Ativas</span><strong>{data.goals.active}</strong></div><div><div className="mb-2 flex justify-between"><span className="text-app-muted">Progresso médio</span><strong>{data.goals.averageProgress}%</strong></div><ProgressBar value={data.goals.averageProgress}/></div><div className="flex justify-between"><span className="text-app-muted">Concluídas em 30 dias</span><strong>{data.goals.completed30d}</strong></div></div></Card>
    </div>

    <Card className="mt-6 p-5"><p className="text-xs leading-5 text-app-muted"><strong className="text-app-text">Como interpretar:</strong> este painel não atribui uma nota à sua vida. Ele mostra fatos registrados por você e tendências mensuráveis. Se uma área estiver zerada, significa apenas que ainda não há registros suficientes naquela área.</p></Card>
  </div>
}
