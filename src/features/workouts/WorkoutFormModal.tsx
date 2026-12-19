import { ModalDialog } from '@/components/ui/ModalDialog'
import { useEffect, useState } from 'react'
import { Dumbbell, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Workout, WorkoutExercise, WorkoutInput } from './workout.types'
import { blankExercise, completedExercises, exerciseCatalog, repeatWorkout } from './workout-session'
import { ExerciseVisual } from './ExerciseVisual'
import { findExerciseMedia } from './exercise-media'
import { loadDraft,saveDraft,deleteDraft,type WorkoutDraft } from './fitness.service'
import { RestTimer } from './RestTimer'

const newExercise = () => blankExercise()
const localDate = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
}

export function WorkoutFormModal({ open, workout, guided = false, template = null, onClose, onSubmit }: { open: boolean; workout: Workout | null; guided?: boolean; template?: Pick<Workout, 'name' | 'exercises'> | null; onClose: () => void; onSubmit: (input: WorkoutInput) => Promise<void> }) {
  const [name, setName] = useState('')
  const [date, setDate] = useState(localDate())
  const [duration, setDuration] = useState('')
  const [notes, setNotes] = useState('')
  const [exercises, setExercises] = useState<WorkoutExercise[]>([newExercise()])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [draft,setDraft]=useState<WorkoutDraft|null>(null),[draftBusy,setDraftBusy]=useState(false),[draftStatus,setDraftStatus]=useState('')
  const [started,setStarted]=useState<number|null>(null),[elapsed,setElapsed]=useState(0)

  useEffect(() => {
    if (!open) return
    setName(workout?.name ?? template?.name ?? '')
    setDate(workout ? workout.performedAt.slice(0, 10) : localDate())
    setDuration(workout?.durationMinutes?.toString() ?? '')
    setNotes(workout?.notes ?? '')
    setExercises(workout?.exercises?.length ? workout.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s })) })) : template ? repeatWorkout(template) : [blankExercise(!guided)])
    setError('');setDraftStatus('');setDraft(null);setStarted(guided&&!workout?Date.now():null);setElapsed(0)
  }, [open, workout, guided, template])
  useEffect(()=>{if(!open||!guided||workout)return;let live=true;void loadDraft().then(r=>{if(live)setDraft(r.draft)}).catch(()=>{if(live)setDraftStatus('Não foi possível consultar rascunhos.')});return()=>{live=false}},[open,guided,workout])
  useEffect(()=>{if(!open||started===null)return;const tick=()=>setElapsed(Math.max(0,Math.floor((Date.now()-started)/1000)));tick();const id=window.setInterval(tick,1000);return()=>window.clearInterval(id)},[open,started])
  function restore(){if(!draft)return;setName(draft.name);setDate(draft.date);setDuration('');setNotes(draft.notes);setExercises(draft.exercises);setStarted(Date.now()-Math.max(0,Number(draft.duration)||0)*60000);setDraftStatus('Rascunho retomado.')}
  async function persistDraft(){setDraftBusy(true);setDraftStatus('');try{const value={name,date,duration:duration||String(Math.floor(elapsed/60)),notes,exercises};await saveDraft(value);setDraft(value);setDraftStatus('Rascunho salvo na sua conta.')}catch(e){setDraftStatus(e instanceof Error?e.message:'Falha ao salvar rascunho.')}finally{setDraftBusy(false)}}
  async function discardDraft(){setDraftBusy(true);try{await deleteDraft();setDraft(null);setDraftStatus('Rascunho removido.')}catch(e){setDraftStatus(e instanceof Error?e.message:'Falha ao remover.')}finally{setDraftBusy(false)}}

  if (!open) return null

  const changeExercise = (index: number, patch: Partial<WorkoutExercise>) => setExercises((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item))
  const changeSet = (exerciseIndex: number, setIndex: number, field: 'reps' | 'weightKg', value: string) => {
    const next = exercises.map((exercise, i) => i !== exerciseIndex ? exercise : { ...exercise, sets: exercise.sets.map((set, j) => j !== setIndex ? set : { ...set, [field]: value === '' ? null : Number(value) }) })
    setExercises(next)
  }
  const addSet = (index: number) => changeExercise(index, { sets: [...exercises[index].sets, { reps: null, weightKg: null, completed: !guided }] })
  const removeSet = (exerciseIndex: number, setIndex: number) => changeExercise(exerciseIndex, { sets: exercises[exerciseIndex].sets.filter((_, i) => i !== setIndex) })

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('')
    if (saving) return
    if (!name.trim()) return setError('Informe o nome do treino.')
    const recorded = guided ? completedExercises(exercises) : exercises
    if (!recorded.length) return setError('Marque pelo menos uma série como concluída antes de salvar.')
    if (recorded.some((exercise) => !exercise.name.trim() || exercise.sets.length === 0)) return setError('Todos os exercícios precisam de nome e pelo menos uma série.')
    try {
      setSaving(true)
      await onSubmit({ name: name.trim(), durationMinutes: duration ? Number(duration) : guided ? Math.min(1440,Math.floor(elapsed/60)) : null, performedAt: new Date(`${date}T12:00:00`).toISOString(), notes: notes.trim() || null, exercises: recorded.map((e) => ({ ...e, name: e.name.trim(), notes: e.notes?.trim() || null })) })
      if(guided&&!workout&&draft)await deleteDraft().catch(()=>{})
      onClose()
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar o treino.') } finally { setSaving(false) }
  }

  return <ModalDialog label="Registro de treino" onClose={() => { if (!saving) onClose() }} className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6">
    <div className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl border border-app-border bg-surface sm:max-w-3xl sm:rounded-3xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-app-border bg-surface p-5"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Dumbbell size={18}/></div><div><h2 className="font-semibold">{workout ? 'Editar treino' : guided ? 'Treino guiado' : 'Novo treino'}</h2><p className="text-xs text-app-muted">{guided ? 'Marque as séries feitas. Só elas serão salvas.' : 'Registre o treino exatamente como foi feito.'}</p></div></div><Button variant="ghost" className="size-11 p-0" aria-label="Fechar formulário" disabled={saving} onClick={onClose}><X size={18}/></Button></div>
      <form onSubmit={submit} className="space-y-5 p-5">
        <div className="grid gap-4 sm:grid-cols-3"><Input label="Nome do treino" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Ex.: Peito e tríceps" className="sm:col-span-1"/><Input label="Data" type="date" value={date} required onChange={(e)=>setDate(e.target.value)}/><Input label="Duração (min)" type="number" min="0" value={duration} onChange={(e)=>setDuration(e.target.value)} placeholder="60"/></div>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Observações</span><textarea value={notes} onChange={(e)=>setNotes(e.target.value)} className="min-h-20 rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" placeholder="Como foi o treino?"/></label>
        <datalist id="workout-exercise-catalog">{exerciseCatalog.map(item => <option key={item} value={item}/>)}</datalist>
        {guided && <><div className="rounded-xl bg-surface-muted p-3 flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs text-app-muted">Tempo da sessão</p><p className="font-mono text-xl font-bold">{Math.floor(elapsed/60)}:{String(elapsed%60).padStart(2,'0')}</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="secondary" disabled={draftBusy||saving} onClick={()=>void persistDraft()}>Salvar rascunho</Button>{draft&&<><Button type="button" variant="secondary" disabled={draftBusy} onClick={restore}>Retomar</Button><Button type="button" variant="ghost" disabled={draftBusy} onClick={()=>{if(window.confirm('Remover rascunho salvo?'))void discardDraft()}}>Descartar</Button></>}</div>{draftStatus&&<p role="status" className="w-full text-xs text-app-muted">{draftStatus}</p>}</div><RestTimer customSeconds={exercises.flatMap(e=>e.target?.restSeconds?[e.target.restSeconds]:[])}/><p className="text-sm font-medium text-app-muted">{exercises.reduce((total, exercise) => total + exercise.sets.filter(set => set.completed).length, 0)} de {exercises.reduce((total, exercise) => total + exercise.sets.length, 0)} séries concluídas</p></>}
        <div className="space-y-4">
          {exercises.map((exercise, exerciseIndex) => <div key={exerciseIndex} className="rounded-2xl border border-app-border bg-surface-muted/40 p-4">
            <div className="flex gap-2"><Input label={`Exercício ${exerciseIndex+1}`} value={exercise.name} onChange={(e)=>changeExercise(exerciseIndex,{name:e.target.value})} placeholder="Busque ou digite um exercício" list="workout-exercise-catalog" className="flex-1"/><Button type="button" variant="ghost" aria-label={`Remover exercício ${exerciseIndex+1}`} className="mt-6 size-10 p-0 text-app-danger" disabled={exercises.length===1} onClick={()=>setExercises(items=>items.filter((_,i)=>i!==exerciseIndex))}><Trash2 size={16}/></Button></div>
            {guided&&exercise.target&&<p className="mt-2 rounded-lg bg-app-primary-soft p-2 text-xs">Planejado: {exercise.target.sets} séries{exercise.target.reps!==null?' · '+exercise.target.reps+' repetições':''}{exercise.target.weightKg!==null?' · '+exercise.target.weightKg+' kg':''}{exercise.target.restSeconds!==null?' · '+exercise.target.restSeconds+'s descanso':''}</p>}
            {guided && findExerciseMedia(exercise.name) && <div className="mt-3 max-w-xs"><ExerciseVisual key={exercise.name} exercise={findExerciseMedia(exercise.name)!} compact/></div>}
            <div className="mt-4 grid grid-cols-[36px_minmax(0,1fr)_minmax(0,1fr)_36px] gap-2 text-xs font-semibold text-app-muted"><span>Série</span><span>Reps</span><span>Carga kg</span><span/></div>
            <div className="mt-2 space-y-2">{exercise.sets.map((set,setIndex)=><div key={setIndex} className="grid grid-cols-[36px_minmax(0,1fr)_minmax(0,1fr)_36px] items-center gap-2">{guided ? <label className="flex flex-col items-center gap-1 text-xs"><input type="checkbox" checked={set.completed} aria-label={`Concluir exercício ${exerciseIndex+1}, série ${setIndex+1}`} onChange={event => changeExercise(exerciseIndex, { sets: exercise.sets.map((item, index) => index === setIndex ? { ...item, completed: event.target.checked } : item) })}/>{setIndex+1}</label> : <span className="text-center text-sm font-semibold">{setIndex+1}</span>}<input className="min-w-0 w-full rounded-xl border border-app-border bg-surface px-2 py-2 outline-none focus:border-app-primary" aria-label={`Repetições, exercício ${exerciseIndex+1}, série ${setIndex+1}`} type="number" min="0" max="1000" value={set.reps ?? ''} onChange={(e)=>changeSet(exerciseIndex,setIndex,'reps',e.target.value)} placeholder="10"/><input className="min-w-0 w-full rounded-xl border border-app-border bg-surface px-2 py-2 outline-none focus:border-app-primary" aria-label={`Carga, exercício ${exerciseIndex+1}, série ${setIndex+1}`} type="number" min="0" max="2000" step="any" value={set.weightKg ?? ''} onChange={(e)=>changeSet(exerciseIndex,setIndex,'weightKg',e.target.value)} placeholder="20"/><Button type="button" variant="ghost" aria-label={`Remover série ${setIndex+1}`} className="size-9 p-0" disabled={exercise.sets.length===1} onClick={()=>removeSet(exerciseIndex,setIndex)}><X size={15}/></Button></div>)}</div>
            <Button type="button" variant="secondary" className="mt-3 py-2" disabled={exercise.sets.length >= 30} onClick={()=>addSet(exerciseIndex)}><Plus size={14}/>Adicionar série</Button>
          </div>)}
          <Button type="button" variant="secondary" disabled={exercises.length >= 50} onClick={()=>setExercises(items=>[...items,blankExercise(!guided)])}><Plus size={16}/>Adicionar exercício</Button>
        </div>
        {error ? <p className="rounded-xl bg-app-danger/10 px-3 py-2 text-sm text-app-danger">{error}</p> : null}
        <div className="flex justify-end gap-2 border-t border-app-border pt-4"><Button type="button" variant="ghost" disabled={saving} onClick={onClose}>Cancelar</Button><Button type="submit" disabled={saving||draftBusy}>{saving ? 'Salvando...' : workout ? 'Salvar alterações' : 'Salvar treino'}</Button></div>
      </form>
    </div>
  </ModalDialog>
}
