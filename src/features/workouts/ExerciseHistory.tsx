import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { exerciseCatalog, exerciseHistory, exerciseRecords, normalizeExerciseName } from './workout-session'
import type { Workout } from './workout.types'

export function ExerciseHistory({ workouts }: { workouts: Workout[] }) {
  const [name, setName] = useState('')
  const options = useMemo(() => [...new Map([...exerciseCatalog, ...workouts.flatMap(workout => workout.exercises.map(exercise => exercise.name))]
    .map(value => [normalizeExerciseName(value), value])).values()].sort((a,b) => a.localeCompare(b, 'pt-BR')), [workouts])
  const history = useMemo(() => exerciseHistory(workouts, name), [workouts, name])
  const records=useMemo(()=>exerciseRecords(workouts,name),[workouts,name])
  const max=Math.max(0,...records.map(r=>r.maxLoad)),maxVolume=Math.max(0,...records.map(r=>r.volume))
  return <Card className="p-5 sm:p-6">
    <h2 className="font-semibold">Evolução por exercício</h2>
    <p className="mt-1 text-xs text-app-muted">Consulte séries realmente registradas, sem valores de demonstração.</p>
    <label className="mt-4 grid gap-2 text-sm font-medium">Exercício
      <input list="workout-history-options" value={name} onChange={event => setName(event.target.value)} placeholder="Buscar exercício" className="w-full rounded-xl border border-app-border bg-surface px-3 py-2 outline-none focus:border-app-primary"/>
    </label>
    <datalist id="workout-history-options">{options.map(option => <option key={option} value={option}/>)}</datalist>
    {name.trim() && <div className="mt-4 space-y-3">{records.length>0&&<><div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-surface-muted p-3"><p className="text-xs text-app-muted">Maior carga registrada</p><strong className="text-xl">{max.toLocaleString('pt-BR')} kg</strong></div><div className="rounded-xl bg-surface-muted p-3"><p className="text-xs text-app-muted">Maior volume por sessão</p><strong className="text-xl">{maxVolume.toLocaleString('pt-BR')} kg</strong></div></div><div className="flex h-36 items-end gap-2 overflow-x-auto" aria-label="Evolução da carga máxima">{records.slice(-15).map((r,i)=><div key={i} className="flex min-w-10 flex-1 flex-col items-center gap-1" title={r.date+' · '+r.maxLoad+' kg'}><span className="text-[10px]">{r.maxLoad}kg</span><div className="w-7 rounded-t bg-app-primary" style={{height:max?Math.max(1,90*r.maxLoad/max):1}}/><span className="text-[10px] text-app-muted">{new Date(r.date).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span></div>)}</div></>}
      {history.length === 0 ? <p className="text-sm text-app-muted">Nenhuma série concluída para esse exercício.</p> : history.slice(0,10).map((entry,index) => <div key={entry.workoutId + '-' + index} className="rounded-xl bg-surface-muted p-3">
        <p className="text-xs font-medium text-app-muted">{new Date(entry.performedAt).toLocaleDateString('pt-BR')}</p>
        <p className="mt-1 break-words text-sm font-semibold">{entry.sets.map(set => `${set.reps ?? '—'} reps${set.weightKg != null ? ` × ${set.weightKg} kg` : ''}`).join(' • ')}</p>
      </div>)}
      {history.length > 10 && <p className="text-xs text-app-muted">Mostrando os 10 registros mais recentes.</p>}
    </div>}
  </Card>
}
