import { useQuickCreate } from '@/components/layout/useQuickCreate'
import {TrainingPlacePicker} from '@/features/workouts/TrainingPlacePicker'
import type {TrainingPlace} from '@/features/workouts/training-place'
import {getFitness,type WorkoutPlan} from '@/features/workouts/fitness.service'
import {CardioHistory} from '@/features/workouts/CardioHistory'
import {WorkoutCalendar} from '@/features/workouts/WorkoutCalendar'
import { Link } from 'react-router'
import { ExerciseCatalog } from '@/features/workouts/ExerciseCatalog'
import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Dumbbell, Gauge, Pencil, Plus, Search, Timer, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { WorkoutFormModal } from '@/features/workouts/WorkoutFormModal'
import { completedVolume } from '@/features/workouts/workout-session'
import { ExerciseHistory } from '@/features/workouts/ExerciseHistory'
import { createWorkout, deleteWorkout, getWorkoutSummary, listWorkouts, updateWorkout } from '@/features/workouts/workout.service'
import type { Workout, WorkoutInput, WorkoutSummary } from '@/features/workouts/workout.types'

const fullDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
const emptySummary: WorkoutSummary = { workoutCount: 0, durationMinutes: 0, exerciseCount: 0, setCount: 0, volumeKg: 0, weekly: [] }

export function WorkoutsPage() {
  useQuickCreate(() => openWorkout('manual'))
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [summary, setSummary] = useState<WorkoutSummary>(emptySummary)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filterDay,setFilterDay]=useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Workout | null>(null)
  const [guided, setGuided] = useState(false)
  const [template, setTemplate] = useState<Pick<Workout,'name'|'exercises'> | null>(null)
  const [place,setPlace]=useState<TrainingPlace>('all')
  const [tab,setTab]=useState<'home'|'catalog'|'history'|'cardio'>('home')
  const [plans,setPlans]=useState<WorkoutPlan[]>([]),[plansError,setPlansError]=useState(false)
  useEffect(()=>{void getFitness().then(r=>setPlans(r.plans)).catch(()=>setPlansError(true))},[])
  const todayPlans=plans.filter(p=>p.weekday===new Date().getDay())
  function startPlan(p:WorkoutPlan){setEditing(null);setGuided(true);setTemplate({name:p.name,exercises:(p.details??p.exercises.map(name=>({name,sets:1,reps:null,weightKg:null,restSeconds:null}))).map(target=>({name:target.name,target,sets:Array.from({length:target.sets},()=>({completed:false,reps:null,weightKg:null}))}))});setModalOpen(true)}

  function openWorkout(mode: 'manual' | 'guided' | 'edit', workout: Workout | null = null) {
    setEditing(mode === 'edit' ? workout : null)
    setGuided(mode === 'guided')
    setTemplate(mode === 'guided' ? workout : null)
    setModalOpen(true)
  }
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function load(showLoading = true) {
    try {
      setError(''); if (showLoading) setLoading(true)
      const [workoutData, summaryData] = await Promise.all([listWorkouts(), getWorkoutSummary()])
      setWorkouts(workoutData); setSummary(summaryData)
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível carregar os treinos.') } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    const dateFilter=filterDay?workouts.filter(w=>{const d=new Date(w.performedAt);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')===filterDay}):workouts
    if (!query) return dateFilter
    return dateFilter.filter((w) => w.name.toLowerCase().includes(query) || w.exercises.some((e) => e.name.toLowerCase().includes(query)))
  }, [workouts, search,filterDay])

  const chartMax = Math.max(1, ...summary.weekly.map((item) => item.workouts))

  async function save(input: WorkoutInput) {
    if (editing) await updateWorkout(editing.id, input)
    else await createWorkout(input)
    await load(false)
  }

  async function remove(workout: Workout) {
    if (!window.confirm(`Excluir o treino “${workout.name}”?`)) return
    try { setDeletingId(workout.id); await deleteWorkout(workout.id); await load() } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível excluir o treino.') } finally { setDeletingId(null) }
  }

  if (loading) return <LoadingState label="Carregando seus treinos..." />
  if (error && workouts.length === 0) return <ErrorState title="Não foi possível carregar os treinos" description={error} onRetry={() => void load()} />

  return <div className="space-y-6">
    <a className="inline-flex text-sm font-semibold text-app-primary underline" href="/automations">Ver progresso e confirmar recompensas</a>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-xs font-bold tracking-[0.18em] text-app-primary">ATIVIDADE FÍSICA</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Treinos</h1><p className="mt-2 max-w-2xl text-sm text-app-muted">Registre o que realmente foi feito e acompanhe volume, duração e consistência.</p></div>
      <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={() => openWorkout('manual')}><Plus size={17}/>Registrar treino</Button><Button onClick={() => openWorkout('guided')}><Dumbbell size={17}/>Iniciar treino</Button></div>
    </div>

    <div className="flex flex-wrap gap-2"><Button variant={tab==='home'?'primary':'secondary'} onClick={()=>setTab('home')}>Início</Button><Button variant={tab==='catalog'?'primary':'secondary'} onClick={()=>setTab('catalog')}>Catálogo</Button><Button variant={tab==='history'?'primary':'secondary'} onClick={()=>setTab('history')}>Histórico e métricas</Button><Button variant={tab==='cardio'?'primary':'secondary'} onClick={()=>setTab('cardio')}>Cardio</Button><Link to="/fitness-plans" className="inline-flex items-center rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold">Fichas e evolução</Link></div>
    {error ? <div className="rounded-xl bg-app-danger/10 px-4 py-3 text-sm text-app-danger">{error}</div> : null}

    {tab==='cardio'?<CardioHistory/>:tab==='home'?<><TrainingPlacePicker showAll={false} value={place} onChange={p=>{setPlace(p);setTab('catalog')}}/><section className="space-y-3"><div className="flex items-center justify-between"><h2 className="text-xl font-bold">Treino de hoje</h2><Link to="/fitness-plans" className="text-sm text-app-primary underline">Organizar semana</Link></div>{plansError?<Card className="p-4 text-sm text-app-muted">Não foi possível consultar suas fichas.</Card>:todayPlans.length?<div className="grid gap-3 sm:grid-cols-2">{todayPlans.map(p=><Card className="p-4 space-y-2" key={p.id}><h3 className="font-bold">{p.name}</h3><p className="text-sm text-app-muted">{p.exercises.join(' · ')}</p><Button onClick={()=>startPlan(p)}>Iniciar ficha</Button></Card>)}</div>:<Card className="p-5"><Dumbbell size={24} className="mb-2 text-app-primary"/><p className="font-semibold">Nenhuma ficha programada para hoje</p><p className="mt-1 text-sm text-app-muted">Crie sua rotina ou comece um treino livre.</p><div className="flex flex-wrap gap-2 mt-4"><Button onClick={()=>openWorkout('guided')}>Treino livre / retomar rascunho</Button><Link to="/fitness-plans" className="rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold">Minhas fichas</Link></div></Card>}</section><div className="grid grid-cols-2 gap-3 sm:grid-cols-4"><Metric label="Treinos" value={String(summary.workoutCount)} icon={Dumbbell}/><Metric label="Tempo total" value={summary.durationMinutes+' min'} icon={Timer}/><Metric label="Séries concluídas" value={String(summary.setCount)} icon={Gauge}/><Metric label="Volume" value={summary.volumeKg.toLocaleString('pt-BR')+' kg'} icon={Dumbbell}/></div><div className="grid gap-3 sm:grid-cols-2"><Card className="p-4 space-y-3"><h3 className="font-semibold">Catálogo visual</h3><p className="text-sm text-app-muted">Encontre exercícios por grupo muscular e equipamento.</p><Button onClick={()=>setTab('catalog')}>Explorar exercícios</Button></Card><Card className="p-4 space-y-3"><h3 className="font-semibold">Último treino</h3><p className="text-sm text-app-muted">{workouts[0]?workouts[0].name:'Nenhum treino registrado'}</p><Button variant="secondary" onClick={()=>setTab('history')}>Histórico e evolução</Button></Card></div></>:tab==='catalog'?<ExerciseCatalog place={place} onPlace={setPlace} onStart={names=>{setEditing(null);setGuided(true);setTemplate({name:names.length===1?names[0]:'Treino personalizado',exercises:names.map(name=>({name,notes:'',sets:[{reps:null,weightKg:null,completed:false}]}))});setModalOpen(true)}}/>:<>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Treinos" value={summary.workoutCount.toString()} icon={Dumbbell}/>
      <Metric label="Tempo total" value={`${summary.durationMinutes} min`} icon={Timer}/>
      <Metric label="Exercícios" value={summary.exerciseCount.toString()} icon={Gauge}/>
      <Metric label="Volume total" value={`${summary.volumeKg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kg`} icon={Dumbbell}/>
    </div>

    <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <Card className="p-5 sm:p-6">
        <div><h2 className="font-semibold">Consistência nas últimas 6 semanas</h2><p className="mt-1 text-xs text-app-muted">Quantidade real de treinos por semana.</p></div>
        <div className="mt-6 grid min-h-44 grid-cols-6 items-end gap-3">
          {summary.weekly.map((item) => <div key={item.week} className="flex h-40 flex-col justify-end gap-2"><div className="flex flex-1 items-end justify-center"><div title={`${item.workouts} treino(s)`} className="w-6 rounded-t-lg bg-app-primary" style={{ height: `${Math.max(item.workouts > 0 ? 8 : 0, (item.workouts / chartMax) * 100)}%` }}/></div><span className="text-center text-[10px] text-app-muted">{new Date(`${item.week}T12:00:00`).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span></div>)}
        </div>
      </Card>
      <Card className="p-5 sm:p-6"><p className="text-sm font-medium text-app-muted">Resumo acumulado</p><div className="mt-5 space-y-4 text-sm"><Row label="Séries registradas" value={summary.setCount.toString()}/><Row label="Exercícios executados" value={summary.exerciseCount.toString()}/><Row label="Minutos treinados" value={summary.durationMinutes.toString()}/><Row label="Volume movimentado" value={`${summary.volumeKg.toLocaleString('pt-BR',{maximumFractionDigits:1})} kg`}/></div></Card>
    </div>

    <WorkoutCalendar workouts={workouts} onDay={setFilterDay}/>
    <ExerciseHistory workouts={workouts}/>

    <Card>
      <div className="flex flex-col gap-3 border-b border-app-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><h2 className="font-semibold">Histórico de treinos</h2><p className="mt-1 text-xs text-app-muted">Treinos salvos na sua conta.</p></div><label className="flex items-center gap-2 rounded-xl border border-app-border bg-surface px-3 py-2 text-sm"><Search size={15} className="text-app-muted"/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Buscar treino ou exercício..." className="min-w-0 bg-transparent outline-none placeholder:text-app-muted"/></label></div>
      {workouts.length === 0 ? <EmptyState icon={Dumbbell} title="Nenhum treino registrado" description="Crie seu primeiro treino e registre exercícios, séries, repetições, carga e duração." actionLabel="Criar primeiro treino" onAction={() => openWorkout('guided')}/>
      : visible.length === 0 ? <div className="p-8 text-center text-sm text-app-muted">Nenhum treino encontrado.</div>
      : <div className="divide-y divide-app-border">{visible.map((workout) => {
          const sets = workout.exercises.reduce((total, exercise) => total + exercise.sets.filter(set=>set.completed).length, 0)
          const volume = completedVolume(workout)
          return <div key={workout.id} className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex items-center gap-2"><h3 className="font-semibold">{workout.name}</h3><span className="rounded-lg bg-app-primary-soft px-2 py-1 text-[10px] font-bold text-app-primary">{workout.exercises.length} EXERCÍCIOS</span></div><p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-app-muted"><span className="flex items-center gap-1"><CalendarDays size={13}/>{fullDate.format(new Date(workout.performedAt))}</span><span>{workout.durationMinutes ?? 0} min</span><span>{sets} séries</span><span>{volume.toLocaleString('pt-BR',{maximumFractionDigits:1})} kg volume</span></p></div><div className="flex flex-wrap gap-1"><Button variant="secondary" onClick={()=>openWorkout('guided', workout)}>Repetir treino</Button><Button aria-label="Editar registro" variant="ghost" className="size-9 p-0" onClick={()=>openWorkout('edit', workout)}><Pencil size={15}/></Button><Button aria-label="Excluir registro" variant="ghost" className="size-9 p-0 text-app-danger" disabled={deletingId===workout.id} onClick={()=>void remove(workout)}><Trash2 size={15}/></Button></div></div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{workout.exercises.map((exercise)=><div key={exercise.id ?? exercise.name} className="rounded-xl bg-surface-muted p-3"><p className="text-sm font-semibold">{exercise.name}</p><p className="mt-1 text-xs text-app-muted">{exercise.sets.filter(s=>s.completed).map((s)=>`${s.reps ?? 0} reps${s.weightKg != null ? ` × ${s.weightKg}kg` : ''}`).join(' • ')}</p></div>)}</div>
          </div>
        })}</div>}
    </Card>

    </>}
    <WorkoutFormModal open={modalOpen} workout={editing} guided={guided} template={template} onClose={()=>{setModalOpen(false);setEditing(null);setTemplate(null);setGuided(false)}} onSubmit={save}/>
  </div>
}

function Metric({label,value,icon:Icon}:{label:string;value:string;icon:typeof Dumbbell}) { return <Card className="p-5"><div className="flex items-start justify-between"><div><p className="text-sm text-app-muted">{label}</p><p className="mt-2 text-xl font-bold tracking-tight">{value}</p></div><div className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={18}/></div></div></Card> }
function Row({label,value}:{label:string;value:string}) { return <div className="flex justify-between border-b border-app-border pb-3 last:border-0 last:pb-0"><span className="text-app-muted">{label}</span><strong>{value}</strong></div> }
