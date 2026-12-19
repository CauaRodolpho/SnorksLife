import {useState} from 'react'
import {Button} from '@/components/ui/Button'
import {Card} from '@/components/ui/Card'
import type {Workout} from './workout.types'
export function WorkoutCalendar({workouts,onDay}:{workouts:Workout[];onDay:(day:string)=>void}){
 const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1))
 const y=month.getFullYear(),m=month.getMonth(),count=new Date(y,m+1,0).getDate(),offset=new Date(y,m,1).getDay()
 const date=(d:number)=>[y,String(m+1).padStart(2,'0'),String(d).padStart(2,'0')].join('-')
 const days=new Map<string,number>();workouts.forEach(w=>{const d=new Date(w.performedAt),key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');days.set(key,(days.get(key)??0)+1)})
 return <Card className="space-y-3 p-4"><div className="flex justify-between gap-2 items-center"><Button variant="ghost" onClick={()=>setMonth(new Date(y,m-1,1))}>Anterior</Button><h3 className="font-semibold capitalize">{month.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</h3><Button variant="ghost" onClick={()=>setMonth(new Date(y,m+1,1))}>Próximo</Button></div><div className="grid grid-cols-7 gap-1 text-center text-xs">{['D','S','T','Q','Q','S','S'].map((d,i)=><span key={'w'+i} className="text-app-muted">{d}</span>)}{Array.from({length:offset},(_,i)=><span key={'o'+i}/>)}{Array.from({length:count},(_,i)=>{const d=date(i+1),n=days.get(d)??0;return <button key={d} onClick={()=>onDay(d)} aria-label={d+': '+n+' treinos'} className={'min-h-10 rounded-lg border border-app-border '+(n?'bg-app-primary-soft text-app-primary font-bold':'bg-surface-muted text-app-muted')}>{i+1}{n>0&&<span className="block text-[10px]">{n}</span>}</button>})}</div><p className="text-xs text-app-muted">Selecione um dia para filtrar o histórico de musculação.</p><Button variant="secondary" onClick={()=>onDay('')}>Todos os dias</Button></Card>
}
