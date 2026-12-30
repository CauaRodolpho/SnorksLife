import { useQuickCreate } from '@/components/layout/useQuickCreate'
import { useSuggestionLaunch } from '@/features/getting-started/use-suggestion-launch'
import { habitSuggestions } from '@/features/getting-started/suggestions'
import { useEffect, useMemo, useState } from 'react'
import { Check, Flame, Pencil, Plus, Repeat2, Search, Target, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { HabitFormModal } from '@/features/habits/HabitFormModal'
import { createHabit, deleteHabit, getHabitSummary, listHabits, toggleHabit, updateHabit } from '@/features/habits/habit.service'
import type { Habit, HabitInput, HabitSummary } from '@/features/habits/habit.types'

const emptySummary: HabitSummary = { activeHabits: 0, completedToday: 0, averageConsistency: 0, bestStreak: 0, last7Days: [] }
const frequencyLabel = (habit: Habit) => habit.frequency === 'daily' ? 'Todos os dias' : habit.frequency === 'weekdays' ? 'Dias úteis' : `${habit.targetPerWeek}x por semana`

export function HabitsPage() {
  useQuickCreate(() => { setEditing(null); setModalOpen(true) })
  const [habits,setHabits]=useState<Habit[]>([])
  const [summary,setSummary]=useState<HabitSummary>(emptySummary)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [search,setSearch]=useState('')
  const [editing,setEditing]=useState<Habit|null>(null)
  const [modalOpen,setModalOpen]=useState(false)
  const [busyId,setBusyId]=useState<string|null>(null)


 const { initialDraft, clearSuggestion } = useSuggestionLaunch(habitSuggestions, setModalOpen, setEditing)
  async function load(){try{setLoading(true);setError('');const [h,s]=await Promise.all([listHabits(),getHabitSummary()]);setHabits(h);setSummary(s)}catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar seus hábitos.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])
  const filtered=useMemo(()=>{const q=search.trim().toLowerCase();return q?habits.filter(h=>h.name.toLowerCase().includes(q)||(h.description??'').toLowerCase().includes(q)):habits},[habits,search])
  async function submit(input:HabitInput){editing?await updateHabit(editing.id,input):await createHabit(input);await load()}
  async function toggle(id:string){try{setBusyId(id);await toggleHabit(id);await load()}finally{setBusyId(null)}}
  async function remove(id:string){if(!confirm('Excluir este hábito e todo o histórico dele?'))return;await deleteHabit(id);await load()}
  if(loading)return <LoadingState/>
  if(error&&habits.length===0)return <ErrorState title="Não foi possível carregar os hábitos" description={error} onRetry={()=>void load()}/>

  const cards=[
    {label:'Hábitos ativos',value:summary.activeHabits,icon:Repeat2},
    {label:'Concluídos hoje',value:summary.completedToday,icon:Check},
    {label:'Consistência média',value:`${summary.averageConsistency}%`,icon:Target},
    {label:'Melhor sequência',value:summary.bestStreak,icon:Flame},
  ]
  const maxDay=Math.max(1,...summary.last7Days.map(d=>d.count))

  return <div>
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-medium text-app-primary">CONSISTÊNCIA</p><h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Hábitos</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-app-muted">Construa consistência com registros reais. Marque somente o que você realmente concluiu.</p></div><Button onClick={()=>{setEditing(null);setModalOpen(true)}}><Plus size={16}/>Criar hábito</Button></div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({label,value,icon:Icon})=><Card key={label} className="p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div><div className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={18}/></div></div></Card>)}</div>

    <Card className="mt-6 p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Últimos 7 dias</h2><p className="mt-1 text-xs text-app-muted">Quantidade de hábitos concluídos por dia.</p></div></div><div className="mt-6 grid h-36 grid-cols-7 items-end gap-2">{summary.last7Days.map(day=><div key={day.date} className="flex h-full flex-col justify-end gap-2"><div className="mx-auto w-full max-w-12 rounded-t-lg bg-app-primary transition-all" style={{height:`${day.count===0?4:Math.max(14,(day.count/maxDay)*100)}%`}}/><div className="text-center"><p className="text-xs font-semibold">{day.count}</p><p className="text-[10px] text-app-muted">{new Date(`${day.date}T12:00:00`).toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}</p></div></div>)}</div></Card>

    <Card className="mt-6"><div className="flex flex-col gap-3 border-b border-app-border p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold">Seus hábitos</h2><p className="mt-1 text-xs text-app-muted">{habits.length} hábito(s) criado(s).</p></div><div className="relative w-full sm:w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-app-muted" size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar hábito" className="w-full rounded-xl border border-app-border bg-surface py-2.5 pl-9 pr-3 text-sm outline-none focus:border-app-primary"/></div></div>
      {habits.length===0?<EmptyState icon={Repeat2} title="Nenhum hábito criado" description="Crie seu primeiro hábito. Todas as métricas continuarão zeradas até você começar a registrar conclusões." actionLabel="Criar primeiro hábito" onAction={()=>{setEditing(null);setModalOpen(true)}}/>:<div className="divide-y divide-app-border">{filtered.map(habit=><div key={habit.id} className="p-5"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{habit.name}</h3>{!habit.isActive?<span className="rounded-full bg-surface-muted px-2 py-1 text-[10px] font-semibold uppercase text-app-muted">Inativo</span>:null}<span className="rounded-full bg-surface-muted px-2 py-1 text-xs text-app-muted">{frequencyLabel(habit)}</span></div>{habit.description?<p className="mt-1 text-sm text-app-muted">{habit.description}</p>:null}<div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-app-muted"><span><strong className="text-app-text">{habit.currentStreak}</strong> {habit.frequency==='weekly'?'semana(s)':'dia(s)'} de sequência</span><span><strong className="text-app-text">{habit.consistency30d}%</strong> consistência em 30 dias</span>{habit.frequency==='weekly'?<span><strong className="text-app-text">{habit.thisWeekCount}/{habit.targetPerWeek}</strong> nesta semana</span>:null}</div></div><div className="flex items-center gap-2"><Button variant={habit.completedToday?'secondary':'primary'} disabled={!habit.isActive||busyId===habit.id} onClick={()=>void toggle(habit.id)}>{habit.completedToday?<><Check size={16}/>Concluído hoje</>:<><Check size={16}/>Marcar hoje</>}</Button><Button aria-label="Editar registro" variant="ghost" className="size-9 p-0" onClick={()=>{setEditing(habit);setModalOpen(true)}}><Pencil size={15}/></Button><Button aria-label="Excluir registro" variant="ghost" className="size-9 p-0 text-app-danger" onClick={()=>void remove(habit.id)}><Trash2 size={15}/></Button></div></div></div>)}</div>}
    </Card>
    <HabitFormModal initialDraft={initialDraft} open={modalOpen} habit={editing} onClose={()=>{setModalOpen(false);clearSuggestion()}} onSubmit={submit}/>
  </div>
}
