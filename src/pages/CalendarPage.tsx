import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, CircleCheckBig, Dumbbell, Goal, ListTodo, Pencil, Plus, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { CalendarEventFormModal } from '@/features/calendar/CalendarEventFormModal'
import { createCalendarEvent, deleteCalendarEvent, getCalendarSummary, listCalendarItems, updateCalendarEvent } from '@/features/calendar/calendar.service'
import type { CalendarEventInput, CalendarItem, CalendarSource, CalendarSummary } from '@/features/calendar/calendar.types'

const emptySummary: CalendarSummary = { today: 0, eventsToday: 0, tasksToday: 0, workoutsToday: 0, goalsToday: 0, upcomingEvents: 0 }
const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const sourceLabel: Record<CalendarSource, string> = { event: 'Evento', task: 'Tarefa', workout: 'Treino', goal: 'Meta' }
const sourcePath: Record<CalendarSource, string> = { event: '/calendar', task: '/tasks', workout: '/workouts', goal: '/goals' }

function sameDay(a: Date | string, b: Date | string) {
  const da = new Date(a); const db = new Date(b)
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate()
}
function startOfGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  return new Date(month.getFullYear(), month.getMonth(), 1 - first.getDay())
}
function endOfGrid(month: Date) { const start = startOfGrid(month); return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 41, 23, 59, 59, 999) }
function formatHour(value: string) { return new Date(value).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }
function titleMonth(value: Date) { return value.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) }

function SourceIcon({ source }: { source: CalendarSource }) {
  const Icon = source === 'event' ? CalendarDays : source === 'task' ? ListTodo : source === 'workout' ? Dumbbell : Goal
  return <Icon size={14} />
}

export function CalendarPage() {
  const navigate = useNavigate()
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [items, setItems] = useState<CalendarItem[]>([])
  const [summary, setSummary] = useState(emptySummary)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CalendarItem | null>(null)

  async function load() {
    try {
      setLoading(true); setError('')
      const from = startOfGrid(month).toISOString(); const to = endOfGrid(month).toISOString()
      const [calendarItems, calendarSummary] = await Promise.all([listCalendarItems(from, to), getCalendarSummary()])
      setItems(calendarItems); setSummary(calendarSummary)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível carregar o calendário.')
    } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [month])

  const days = useMemo(() => {
    const start = startOfGrid(month)
    return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index))
  }, [month])
  const selectedItems = useMemo(() => items.filter((item) => sameDay(item.startsAt, selectedDate)), [items, selectedDate])

  async function submit(input: CalendarEventInput) {
    if (editing) await updateCalendarEvent(editing.sourceId, input)
    else await createCalendarEvent(input)
    await load()
  }
  async function remove(item: CalendarItem) {
    if (!confirm('Excluir este evento?')) return
    await deleteCalendarEvent(item.sourceId)
    await load()
  }

  if (loading && items.length === 0) return <LoadingState />
  if (error && items.length === 0) return <ErrorState title="Não foi possível carregar o calendário" description={error} onRetry={() => void load()} />

  const cards = [
    { label: 'Itens hoje', value: summary.today, icon: CircleCheckBig },
    { label: 'Eventos hoje', value: summary.eventsToday, icon: CalendarDays },
    { label: 'Tarefas hoje', value: summary.tasksToday, icon: ListTodo },
    { label: 'Treinos hoje', value: summary.workoutsToday, icon: Dumbbell },
  ]

  return <div>
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-medium text-app-primary">PLANEJAMENTO</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Calendário</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-app-muted">Veja compromissos, tarefas, treinos e metas no mesmo lugar sem duplicar informações.</p></div>
      <Button onClick={() => { setEditing(null); setOpen(true) }}><Plus size={16}/>Adicionar evento</Button>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, icon: Icon }) => <Card key={label} className="p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div><div className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={18}/></div></div></Card>)}</div>

    <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border p-5">
          <div className="flex items-center gap-2"><Button variant="ghost" className="size-9 p-0" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={18}/></Button><h2 className="min-w-44 text-center font-semibold capitalize">{titleMonth(month)}</h2><Button variant="ghost" className="size-9 p-0" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={18}/></Button></div>
          <Button variant="secondary" onClick={() => { const now = new Date(); setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); setSelectedDate(now) }}>Hoje</Button>
        </div>
        <div className="grid grid-cols-7 border-b border-app-border bg-surface-muted/40">{weekDays.map((day) => <div key={day} className="px-2 py-3 text-center text-xs font-semibold uppercase tracking-wide text-app-muted">{day}</div>)}</div>
        <div className="grid grid-cols-7">{days.map((day) => {
          const dayItems = items.filter((item) => sameDay(item.startsAt, day)); const outside = day.getMonth() !== month.getMonth(); const today = sameDay(day, new Date()); const selected = sameDay(day, selectedDate)
          return <button key={day.toISOString()} onClick={() => setSelectedDate(day)} className={`min-h-24 border-b border-r border-app-border p-2 text-left transition hover:bg-surface-muted/50 sm:min-h-28 ${outside ? 'opacity-40' : ''} ${selected ? 'bg-app-primary-soft/40' : ''}`}><div className={`mb-2 grid size-7 place-items-center rounded-full text-xs font-semibold ${today ? 'bg-app-primary text-white' : ''}`}>{day.getDate()}</div><div className="grid gap-1">{dayItems.slice(0, 3).map((item) => <div key={item.id} className="truncate rounded-md bg-surface px-1.5 py-1 text-[10px] font-medium shadow-sm"><span className="mr-1 text-app-primary">•</span>{item.title}</div>)}{dayItems.length > 3 ? <span className="text-[10px] text-app-muted">+{dayItems.length - 3} itens</span> : null}</div></button>
        })}</div>
      </Card>

      <Card className="h-fit overflow-hidden">
        <div className="border-b border-app-border p-5"><p className="text-xs font-semibold uppercase tracking-wide text-app-primary">Dia selecionado</p><h2 className="mt-1 font-semibold capitalize">{selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</h2></div>
        {selectedItems.length === 0 ? <EmptyState icon={CalendarDays} title="Nada planejado" description="Não existem eventos, tarefas, treinos ou metas para este dia." actionLabel="Adicionar evento" onAction={() => { setEditing(null); setOpen(true) }} /> : <div className="divide-y divide-app-border">{selectedItems.map((item) => <div key={item.id} className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2 text-xs font-semibold text-app-primary"><SourceIcon source={item.source}/>{sourceLabel[item.source]} • {formatHour(item.startsAt)}</div><h3 className="mt-1 truncate font-semibold">{item.title}</h3>{item.description ? <p className="mt-1 line-clamp-2 text-sm text-app-muted">{item.description}</p> : null}</div>{item.editable ? <div className="flex gap-1"><Button aria-label="Editar registro" variant="ghost" className="size-8 p-0" onClick={() => { setEditing(item); setOpen(true) }}><Pencil size={14}/></Button><Button aria-label="Excluir registro" variant="ghost" className="size-8 p-0 text-app-danger" onClick={() => void remove(item)}><Trash2 size={14}/></Button></div> : null}</div>{!item.editable ? <Button variant="ghost" className="mt-3 px-0 text-xs text-app-primary" onClick={() => navigate(sourcePath[item.source])}>Abrir em {sourceLabel[item.source].toLowerCase()}</Button> : null}</div>)}</div>}
      </Card>
    </div>

    <CalendarEventFormModal open={open} event={editing} initialDate={selectedDate} onClose={() => setOpen(false)} onSubmit={submit}/>
  </div>
}
