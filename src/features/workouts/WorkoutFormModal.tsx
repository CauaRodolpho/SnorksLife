import { ModalDialog } from '@/components/ui/ModalDialog'
import { useEffect, useState } from 'react'
import { Dumbbell, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Workout, WorkoutExercise, WorkoutInput } from './workout.types'

const newExercise = (): WorkoutExercise => ({ name: '', notes: '', sets: [{ reps: null, weightKg: null, completed: true }] })

export function WorkoutFormModal({ open, workout, onClose, onSubmit }: { open: boolean; workout: Workout | null; onClose: () => void; onSubmit: (input: WorkoutInput) => Promise<void> }) {
  const [name, setName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [duration, setDuration] = useState('')
  const [notes, setNotes] = useState('')
  const [exercises, setExercises] = useState<WorkoutExercise[]>([newExercise()])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(workout?.name ?? '')
    setDate(workout ? workout.performedAt.slice(0, 10) : new Date().toISOString().slice(0, 10))
    setDuration(workout?.durationMinutes?.toString() ?? '')
    setNotes(workout?.notes ?? '')
    setExercises(workout?.exercises?.length ? workout.exercises.map((e) => ({ ...e, sets: e.sets.map((s) => ({ ...s })) })) : [newExercise()])
    setError('')
  }, [open, workout])

  if (!open) return null

  const changeExercise = (index: number, patch: Partial<WorkoutExercise>) => setExercises((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item))
  const changeSet = (exerciseIndex: number, setIndex: number, field: 'reps' | 'weightKg', value: string) => {
    const next = exercises.map((exercise, i) => i !== exerciseIndex ? exercise : { ...exercise, sets: exercise.sets.map((set, j) => j !== setIndex ? set : { ...set, [field]: value === '' ? null : Number(value) }) })
    setExercises(next)
  }
  const addSet = (index: number) => changeExercise(index, { sets: [...exercises[index].sets, { reps: null, weightKg: null, completed: true }] })
  const removeSet = (exerciseIndex: number, setIndex: number) => changeExercise(exerciseIndex, { sets: exercises[exerciseIndex].sets.filter((_, i) => i !== setIndex) })

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('')
    if (!name.trim()) return setError('Informe o nome do treino.')
    if (exercises.some((exercise) => !exercise.name.trim() || exercise.sets.length === 0)) return setError('Todos os exercícios precisam de nome e pelo menos uma série.')
    try {
      setSaving(true)
      await onSubmit({ name: name.trim(), durationMinutes: duration ? Number(duration) : null, performedAt: new Date(`${date}T12:00:00`).toISOString(), notes: notes.trim() || null, exercises: exercises.map((e) => ({ ...e, name: e.name.trim(), notes: e.notes?.trim() || null })) })
      onClose()
    } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível salvar o treino.') } finally { setSaving(false) }
  }

  return <ModalDialog label="Registro de treino" onClose={onClose} className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-6">
    <div className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl border border-app-border bg-surface sm:max-w-3xl sm:rounded-3xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-app-border bg-surface p-5"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Dumbbell size={18}/></div><div><h2 className="font-semibold">{workout ? 'Editar treino' : 'Novo treino'}</h2><p className="text-xs text-app-muted">Registre o treino exatamente como foi feito.</p></div></div><Button variant="ghost" className="size-11 p-0" aria-label="Fechar formulário" onClick={onClose}><X size={18}/></Button></div>
      <form onSubmit={submit} className="space-y-5 p-5">
        <div className="grid gap-4 sm:grid-cols-3"><Input label="Nome do treino" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Ex.: Peito e tríceps" className="sm:col-span-1"/><Input label="Data" type="date" value={date} onChange={(e)=>setDate(e.target.value)}/><Input label="Duração (min)" type="number" min="0" value={duration} onChange={(e)=>setDuration(e.target.value)} placeholder="60"/></div>
        <label className="grid gap-1.5 text-sm"><span className="font-medium">Observações</span><textarea value={notes} onChange={(e)=>setNotes(e.target.value)} className="min-h-20 rounded-xl border border-app-border bg-surface px-3.5 py-2.5 outline-none focus:border-app-primary" placeholder="Como foi o treino?"/></label>
        <div className="space-y-4">
          {exercises.map((exercise, exerciseIndex) => <div key={exerciseIndex} className="rounded-2xl border border-app-border bg-surface-muted/40 p-4">
            <div className="flex gap-2"><Input label={`Exercício ${exerciseIndex+1}`} value={exercise.name} onChange={(e)=>changeExercise(exerciseIndex,{name:e.target.value})} placeholder="Ex.: Supino reto" className="flex-1"/><Button type="button" variant="ghost" className="mt-6 size-10 p-0 text-app-danger" disabled={exercises.length===1} onClick={()=>setExercises(items=>items.filter((_,i)=>i!==exerciseIndex))}><Trash2 size={16}/></Button></div>
            <div className="mt-4 grid grid-cols-[44px_1fr_1fr_38px] gap-2 text-xs font-semibold text-app-muted"><span>Série</span><span>Reps</span><span>Carga kg</span><span/></div>
            <div className="mt-2 space-y-2">{exercise.sets.map((set,setIndex)=><div key={setIndex} className="grid grid-cols-[44px_1fr_1fr_38px] items-center gap-2"><span className="text-center text-sm font-semibold">{setIndex+1}</span><input className="rounded-xl border border-app-border bg-surface px-3 py-2 outline-none focus:border-app-primary" type="number" min="0" value={set.reps ?? ''} onChange={(e)=>changeSet(exerciseIndex,setIndex,'reps',e.target.value)} placeholder="10"/><input className="rounded-xl border border-app-border bg-surface px-3 py-2 outline-none focus:border-app-primary" type="number" min="0" step="0.5" value={set.weightKg ?? ''} onChange={(e)=>changeSet(exerciseIndex,setIndex,'weightKg',e.target.value)} placeholder="20"/><Button type="button" variant="ghost" className="size-9 p-0" disabled={exercise.sets.length===1} onClick={()=>removeSet(exerciseIndex,setIndex)}><X size={15}/></Button></div>)}</div>
            <Button type="button" variant="secondary" className="mt-3 py-2" onClick={()=>addSet(exerciseIndex)}><Plus size={14}/>Adicionar série</Button>
          </div>)}
          <Button type="button" variant="secondary" onClick={()=>setExercises(items=>[...items,newExercise()])}><Plus size={16}/>Adicionar exercício</Button>
        </div>
        {error ? <p className="rounded-xl bg-app-danger/10 px-3 py-2 text-sm text-app-danger">{error}</p> : null}
        <div className="flex justify-end gap-2 border-t border-app-border pt-4"><Button type="button" variant="ghost" onClick={onClose}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando...' : workout ? 'Salvar alterações' : 'Salvar treino'}</Button></div>
      </form>
    </div>
  </ModalDialog>
}
