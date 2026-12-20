import { AssistantBriefing } from '@/features/assistant/AssistantBriefing'
import { TodayRoutineCard } from '@/features/dashboard/TodayRoutineCard'
import { GettingStartedCard } from '@/features/getting-started/GettingStartedCard'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Dumbbell,
  Goal,
  ListChecks,
  Repeat2,
  Salad,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { DailyOverview } from '@/features/dashboard/DailyOverview'
import { SummaryCard } from '@/features/dashboard/SummaryCard'
import { getDashboard } from '@/features/dashboard/dashboard.service'
import type { DashboardActivity, DashboardData } from '@/features/dashboard/dashboard.types'
import { useAuthStore } from '@/store/auth.store'

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const date = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' })
const time = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' })

const activityIcons = {
  finance: CircleDollarSign,
  workout: Dumbbell,
  nutrition: Salad,
  task: ListChecks,
  habit: Repeat2,
  event: CalendarDays,
  goal: Goal,
} as const

function ActivityRow({ item }: { item: DashboardActivity }) {
  const Icon = activityIcons[item.type]
  return (
    <Link to={item.href} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-surface-muted">
      <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={17} /></div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{item.title}</p>
        <p className="truncate text-xs text-app-muted">{item.description}</p>
      </div>
      <p className="shrink-0 text-[11px] text-app-muted">{shortDate.format(new Date(item.occurredAt))}</p>
    </Link>
  )
}

export function DashboardPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  async function loadDashboard() {
    setStatus('loading')
    try {
      setData(await getDashboard())
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  useEffect(() => { void loadDashboard() }, [])

  if (status === 'loading') return <LoadingState />
  if (status === 'error' || !data) return <ErrorState title="Não foi possível carregar seu dashboard" description="Verifique se a API do SnorksLife está rodando e tente novamente." onRetry={() => void loadDashboard()} />

  const { summary, today, finance30, latestWorkout, activeGoals, upcomingEvents, recentActivity, intelligence } = data
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? 'você'
  const pendingHabits = today.habits.filter((habit) => !habit.completed)
  const todayItems = today.tasks.length + today.events.length + pendingHabits.length

  const cards = [
    { label: 'Saldo atual', value: money.format(summary.balance), helper: summary.balance === 0 ? 'Sem movimentações ou saldo zerado' : 'Calculado pelas suas movimentações', icon: CircleDollarSign, tone: 'finance' as const, href: '/finance' },
    { label: 'Treinos registrados', value: String(summary.workouts), helper: summary.workouts === 0 ? 'Nenhum treino registrado' : 'Histórico total de treinos', icon: Dumbbell, tone: 'fitness' as const, href: '/workouts' },
    { label: 'Hábitos hoje', value: String(summary.habitsCompleted), helper: pendingHabits.length === 0 && today.habits.length > 0 ? 'Tudo concluído por hoje' : `${pendingHabits.length} pendente(s) hoje`, icon: Repeat2, tone: 'finance' as const, href: '/habits' },
    { label: 'Tarefas abertas', value: String(summary.pendingTasks), helper: summary.pendingTasks === 0 ? 'Nenhuma tarefa aberta' : 'Pendentes ou em andamento', icon: ListChecks, tone: 'planning' as const, href: '/tasks' },
    { label: 'Metas ativas', value: String(summary.goals), helper: summary.goals === 0 ? 'Nenhuma meta ativa' : 'Objetivos em andamento', icon: Goal, tone: 'library' as const, href: '/goals' },
    { label: 'Próximos eventos', value: String(summary.events), helper: summary.events === 0 ? 'Sua agenda está livre' : 'Eventos futuros cadastrados', icon: CalendarDays, tone: 'neutral' as const, href: '/calendar' },
  ]

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-sm font-medium capitalize text-app-muted">{date.format(new Date())}</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Olá, {firstName}!</h1>
          <p className="mt-2 text-sm capitalize text-app-muted">{todayItems === 0 ? 'sem prioridades cadastradas para hoje' : `${todayItems} item(ns) pedindo sua atenção`}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/tasks" className="rounded-xl bg-app-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">+ Nova tarefa</Link>
          <Link to="/calendar" className="rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 dark:hover:brightness-110">Abrir agenda</Link>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <DailyOverview completed={today.habits.length - pendingHabits.length} total={today.habits.length} tasks={today.tasks.length} events={today.events.length} />
        <section className="grid grid-cols-2 gap-3">
          {[
            { label: 'Treinos', detail: 'Rotina e evolução', href: '/workouts', icon: Dumbbell, tone: 'fitness' },
            { label: 'Nutrição', detail: 'Refeições e água', href: '/nutrition', icon: Salad, tone: 'nutrition' },
            { label: 'Biblioteca', detail: 'Sua leitura', href: '/library', icon: BookOpen, tone: 'library' },
            { label: 'Finanças', detail: 'Entradas e saídas', href: '/finance', icon: CircleDollarSign, tone: 'finance' },
          ].map(({ label, detail, href, icon: Icon, tone }) => (
            <Link key={href} to={href} data-tone={tone} className="soft-card soft-tone soft-shortcut flex min-w-0 flex-col justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center">
              <div className="soft-module-icon grid size-11 shrink-0 place-items-center rounded-2xl"><Icon size={22} /></div>
              <div className="min-w-0 flex-1"><h2 className="text-sm font-bold">{label}</h2><p className="mt-1 text-xs text-app-muted">{detail}</p></div>
              <ArrowRight size={15} className="hidden shrink-0 text-app-muted sm:block" />
            </Link>
          ))}
        </section>
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => <SummaryCard key={card.label} {...card} />)}
      </section>
      <AssistantBriefing/>
      <TodayRoutineCard habits={data.today.habits} onRefresh={loadDashboard} />
      <GettingStartedCard />

      <section className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <Card className="overflow-hidden">
          <div className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-app-primary"><BrainCircuit size={16}/> Foco recomendado</div><h2 className="mt-3 text-xl font-bold text-app-text">{intelligence.primaryFocus.title}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-app-muted">{intelligence.primaryFocus.description}</p></div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${intelligence.focusLevel==='high'?'bg-app-danger/10 text-app-danger':intelligence.focusLevel==='medium'?'bg-app-warning/10 text-app-warning':'bg-app-success/10 text-app-success'}`}>{intelligence.focusLevel==='high'?'Atenção alta':intelligence.focusLevel==='medium'?'Atenção moderada':'Dia controlado'}</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2"><Link to={intelligence.primaryFocus.path} className="inline-flex items-center gap-2 rounded-xl bg-app-primary px-4 py-2.5 text-sm font-semibold text-white">Resolver agora <ArrowRight size={15}/></Link><Link to="/assistant" className="inline-flex items-center gap-2 rounded-xl border border-app-border px-4 py-2.5 text-sm font-semibold text-app-text"><Sparkles size={15}/> Perguntar ao Assistente</Link></div>
          </div>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-app-muted">Carga de hoje</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-surface-muted p-3"><strong className="block text-xl text-app-text">{today.tasks.length}</strong><span className="text-[11px] text-app-muted">tarefas</span></div>
            <div className="rounded-xl bg-surface-muted p-3"><strong className="block text-xl text-app-text">{today.events.length}</strong><span className="text-[11px] text-app-muted">eventos</span></div>
            <div className="rounded-xl bg-surface-muted p-3"><strong className="block text-xl text-app-text">{intelligence.pendingHabits}</strong><span className="text-[11px] text-app-muted">hábitos</span></div>
          </div>
          <div className="mt-3 space-y-2"><div className="flex items-center justify-between rounded-xl border border-app-border px-3 py-2"><span className="text-xs text-app-muted">Tarefas atrasadas</span><strong className={intelligence.overdueTasks>0?'text-app-danger':'text-app-success'}>{intelligence.overdueTasks}</strong></div><Link to="/integrations" className="flex items-center justify-between rounded-xl border border-app-border px-3 py-2 transition hover:bg-surface-muted"><span className="text-xs text-app-muted">Conexões entre módulos</span><strong className="text-app-primary">{intelligence.connections}</strong></Link></div>
        </Card>
      </section>

      {intelligence.insights.length>0&&<section>
        <div className="mb-3 flex items-center justify-between"><div><h2 className="font-bold text-app-text">Precisa da sua atenção</h2><p className="text-xs text-app-muted">Padrões detectados automaticamente nos seus dados.</p></div><Link to="/insights" className="text-xs font-semibold text-app-primary">Ver todos</Link></div>
        <div className="grid gap-3 md:grid-cols-3">{intelligence.insights.map(insight=><Link key={insight.id} to={insight.path} className="rounded-2xl border border-app-danger/20 bg-app-danger/5 p-4 transition hover:border-app-danger/40"><div className="flex items-center gap-2 text-app-danger"><AlertTriangle size={16}/><span className="text-xs font-bold uppercase">{insight.category}</span></div><p className="mt-2 text-sm font-bold text-app-text">{insight.title}</p><p className="mt-1 line-clamp-2 text-xs leading-5 text-app-muted">{insight.message}</p></Link>)}</div>
      </section>}

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="flex items-center justify-between border-b border-app-border px-5 py-4">
            <div><h2 className="font-semibold">Prioridades de hoje</h2><p className="mt-1 text-xs text-app-muted">Tarefas, compromissos e hábitos que pertencem ao seu dia.</p></div>
            <Link to="/calendar" className="text-xs font-semibold text-app-primary">Ver agenda</Link>
          </div>
          <div className="p-4">
            {todayItems === 0 ? (
              <EmptyState icon={CheckCircle2} title="Nada pendente para hoje" description="Quando houver tarefas, eventos ou hábitos ativos, eles aparecerão aqui automaticamente." actionLabel="Organizar meu dia" onAction={() => navigate('/tasks')} />
            ) : (
              <div className="space-y-4">
                {today.tasks.length > 0 && <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-app-muted">Tarefas</p>
                  <div className="space-y-1">{today.tasks.map((task) => <Link key={task.id} to="/tasks" className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-surface-muted"><ListChecks size={17} className="text-app-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{task.title}</p><p className="text-xs text-app-muted">Prioridade {task.priority}{task.dueAt ? ` • ${time.format(new Date(task.dueAt))}` : ''}</p></div><ArrowRight size={15} className="text-app-muted" /></Link>)}</div>
                </div>}
                {today.events.length > 0 && <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-app-muted">Compromissos</p>
                  <div className="space-y-1">{today.events.map((event) => <Link key={event.id} to="/calendar" className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-surface-muted"><CalendarDays size={17} className="text-app-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{event.title}</p><p className="text-xs text-app-muted">{time.format(new Date(event.startsAt))}{event.endsAt ? ` – ${time.format(new Date(event.endsAt))}` : ''}</p></div><ArrowRight size={15} className="text-app-muted" /></Link>)}</div>
                </div>}
                {today.habits.length > 0 && <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-app-muted">Hábitos</p>
                  <div className="grid gap-2 sm:grid-cols-2">{today.habits.map((habit) => <Link key={habit.id} to="/habits" className={`flex items-center gap-3 rounded-xl border p-3 transition ${habit.completed ? 'border-app-border bg-surface-muted opacity-70' : 'border-app-border hover:border-app-primary'}`}><div className={`grid size-7 place-items-center rounded-full ${habit.completed ? 'bg-app-success text-white' : 'bg-app-primary-soft text-app-primary'}`}>{habit.completed ? <CheckCircle2 size={16} /> : <Repeat2 size={15} />}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{habit.name}</p><p className="text-xs text-app-muted">{habit.completed ? 'Concluído hoje' : 'Pendente hoje'}</p></div></Link>)}</div>
                </div>}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between border-b border-app-border px-5 py-4"><div><h2 className="font-semibold">Próximos compromissos</h2><p className="mt-1 text-xs text-app-muted">Próximos 7 dias.</p></div><CalendarDays size={18} className="text-app-primary" /></div>
          <div className="p-4">
            {upcomingEvents.length === 0 ? <EmptyState icon={CalendarDays} title="Agenda livre" description="Nenhum evento cadastrado para os próximos sete dias." actionLabel="Criar evento" onAction={() => navigate('/calendar')} /> : <div className="space-y-2">{upcomingEvents.map((event) => <Link key={event.id} to="/calendar" className="flex gap-3 rounded-xl p-3 transition hover:bg-surface-muted"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-app-primary-soft text-xs font-bold text-app-primary">{new Date(event.startsAt).getDate()}</div><div className="min-w-0"><p className="truncate text-sm font-semibold">{event.title}</p><p className="mt-0.5 text-xs text-app-muted">{shortDate.format(new Date(event.startsAt))} • {time.format(new Date(event.startsAt))}</p></div></Link>)}</div>}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-start justify-between"><div><p className="text-sm font-semibold">Financeiro • 30 dias</p><p className="mt-1 text-xs text-app-muted">Fluxo real do período</p></div><CircleDollarSign size={19} className="text-app-primary" /></div>
          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm text-app-muted"><TrendingUp size={15} className="text-app-success" /> Entradas</span><strong className="text-sm">{money.format(finance30.income)}</strong></div>
            <div className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm text-app-muted"><TrendingDown size={15} className="text-app-danger" /> Saídas</span><strong className="text-sm">{money.format(finance30.expenses)}</strong></div>
            <div className="border-t border-app-border pt-3"><div className="flex items-center justify-between"><span className="text-sm font-semibold">Resultado</span><strong className={finance30.net < 0 ? 'text-app-danger' : 'text-app-success'}>{money.format(finance30.net)}</strong></div><p className="mt-1 text-xs text-app-muted">{finance30.count} movimentação(ões)</p></div>
          </div>
          <Link to="/finance" className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-app-primary">Abrir financeiro <ArrowRight size={14} /></Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between"><div><p className="text-sm font-semibold">Último treino</p><p className="mt-1 text-xs text-app-muted">Seu registro mais recente</p></div><Dumbbell size={19} className="text-app-primary" /></div>
          {latestWorkout ? <div className="mt-5"><h3 className="text-lg font-bold">{latestWorkout.name}</h3><div className="mt-3 flex flex-wrap gap-2"><span className="rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs text-app-muted"><Clock3 size={13} className="mr-1 inline" />{latestWorkout.durationMinutes ?? 0} min</span><span className="rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs text-app-muted">{latestWorkout.exercises.length} exercício(s)</span></div><p className="mt-3 text-xs text-app-muted">Realizado em {shortDate.format(new Date(latestWorkout.performedAt))}</p></div> : <div className="mt-5 text-sm text-app-muted">Nenhum treino registrado ainda.</div>}
          <Link to="/workouts" className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-app-primary">Abrir treinos <ArrowRight size={14} /></Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between"><div><p className="text-sm font-semibold">Metas em andamento</p><p className="mt-1 text-xs text-app-muted">Progresso dos seus objetivos</p></div><Goal size={19} className="text-app-primary" /></div>
          {activeGoals.length === 0 ? <div className="mt-5 text-sm text-app-muted">Nenhuma meta ativa.</div> : <div className="mt-5 space-y-4">{activeGoals.slice(0, 3).map((goal) => <div key={goal.id}><div className="mb-1.5 flex items-center justify-between gap-3"><p className="truncate text-sm font-semibold">{goal.title}</p><span className="text-xs font-bold text-app-primary">{goal.progress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-app-primary transition-all" style={{ width: `${Math.max(0, Math.min(100, goal.progress))}%` }} /></div>{goal.targetDate && <p className="mt-1 text-[11px] text-app-muted">Prazo {shortDate.format(new Date(goal.targetDate))}</p>}</div>)}</div>}
          <Link to="/goals" className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-app-primary">Abrir metas <ArrowRight size={14} /></Link>
        </Card>
      </section>

      <section>
        <Card>
          <div className="flex items-center justify-between border-b border-app-border px-5 py-4"><div><h2 className="font-semibold">Atividade recente</h2><p className="mt-1 text-xs text-app-muted">Últimas ações registradas em diferentes áreas da sua vida.</p></div><Link to="/analytics" className="text-xs font-semibold text-app-primary">Ver Analytics</Link></div>
          <div className="p-3">{recentActivity.length === 0 ? <EmptyState icon={ListChecks} title="Nenhuma atividade ainda" description="Financeiro, treinos, refeições, hábitos e tarefas aparecerão aqui conforme você usar o SnorksLife." actionLabel="Começar a organizar" onAction={() => navigate('/tasks')} /> : <div className="grid gap-1 md:grid-cols-2">{recentActivity.map((item) => <ActivityRow key={`${item.type}-${item.id}`} item={item} />)}</div>}</div>
        </Card>
      </section>
    </div>
  )
}

