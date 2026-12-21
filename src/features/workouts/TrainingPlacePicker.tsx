import { House, Dumbbell, LayoutGrid } from 'lucide-react'
import type { TrainingPlace } from './training-place'

const places=[
  {id:'home',name:'Em casa',hint:'Sem aparelhos',Icon:House},
  {id:'gym',name:'Academia',hint:'Cargas e aparelhos',Icon:Dumbbell},
] as const
export function TrainingPlacePicker({value,onChange,showAll=true}:{value:TrainingPlace;onChange:(place:TrainingPlace)=>void;showAll?:boolean}){
  return <div role="group" aria-label="Onde treinar" className="space-y-2">
    <div className="grid grid-cols-2 gap-3">{places.map(({id,name,hint,Icon})=>
      <button key={id} aria-pressed={value===id} type="button" onClick={()=>onChange(id)}
        className={'flex min-w-0 flex-col gap-2 rounded-2xl border p-3 text-left transition sm:flex-row sm:items-center sm:gap-4 sm:p-4 '+(value===id?'border-app-primary bg-app-primary-soft':'border-app-border bg-surface hover:border-app-primary')}>
        <span className="grid size-10 place-items-center rounded-xl bg-app-primary-soft text-app-primary"><Icon size={21}/></span>
        <span><strong className="block text-base text-app-text">{name}</strong><span className="text-xs text-app-muted">{hint}</span></span>
      </button>)}</div>
    {showAll&&<button type="button" aria-pressed={value==='all'} onClick={()=>onChange('all')} className={'inline-flex min-h-10 items-center gap-2 text-sm font-semibold '+(value==='all'?'text-app-primary':'text-app-muted')}><LayoutGrid size={16}/>Todos os exercícios</button>}
  </div>
}
