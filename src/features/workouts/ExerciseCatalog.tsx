import { useMemo,useState } from 'react'
import { Search, Dumbbell } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { normalizeExerciseName } from './workout-session'
import { visualExercises,muscularGroups } from './exercise-media'
import { ExerciseVisual } from './ExerciseVisual'

export function ExerciseCatalog({onStart}:{onStart:(name:string)=>void}){
 const [query,setQuery]=useState(''),[group,setGroup]=useState('Todos')
 const visible=useMemo(()=>visualExercises.filter(item=>(group==='Todos'||item.group===group)&&normalizeExerciseName(item.name).includes(normalizeExerciseName(query))),[group,query])
 return <section className="space-y-4"><div><h2 className="text-xl font-bold">Catálogo de exercícios</h2><p className="mt-1 text-sm text-app-muted">Filtre por músculo e inicie um treino com qualquer exercício. As ilustrações mostram posições de referência; não substituem orientação profissional.</p></div><label className="flex items-center gap-2 rounded-xl border border-app-border bg-surface px-3 py-3"><Search size={17} className="text-app-muted"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar exercício" aria-label="Buscar exercício" className="min-w-0 flex-1 bg-transparent outline-none"/></label><div className="flex flex-wrap gap-2">{['Todos',...muscularGroups].map(g=><Button key={g} variant={group===g?'primary':'secondary'} aria-pressed={group===g} onClick={()=>setGroup(g)} className="px-3 text-xs">{g}</Button>)}</div><p className="text-xs text-app-muted">{visible.length} exercícios</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{visible.map(item=><Card key={item.name} className="flex min-w-0 flex-col gap-2 p-2 sm:p-3"><ExerciseVisual exercise={item}/><div className="flex-1"><p className="text-xs text-app-muted">{item.group}</p><h3 className="break-words font-semibold text-sm">{item.name}</h3></div><Button type="button" className="px-2 text-xs" onClick={()=>onStart(item.name)}><Dumbbell size={14}/>Treinar</Button></Card>)}</div>{!visible.length&&<p className="text-sm text-app-muted">Nenhum exercício encontrado.</p>}</section>
}
