import { useState } from 'react'
import { Activity, ArrowRight, Check, Dumbbell, ListTodo, Target, Utensils, WalletCards, CalendarDays, Repeat2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { completeOnboarding, skipOnboarding, type LifeArea } from '@/features/onboarding/onboarding.service'
import { ApiError } from '@/services/http'

const options: {id:LifeArea; label:string; description:string; icon:typeof Activity}[] = [
  {id:'finance',label:'Finanças',description:'Receitas, despesas e objetivos financeiros.',icon:WalletCards},
  {id:'workouts',label:'Treinos',description:'Sessões, exercícios e evolução física.',icon:Dumbbell},
  {id:'nutrition',label:'Nutrição',description:'Refeições, macros e hidratação.',icon:Utensils},
  {id:'habits',label:'Hábitos',description:'Rotinas e consistência diária.',icon:Repeat2},
  {id:'tasks',label:'Tarefas',description:'Prioridades, prazos e execução.',icon:ListTodo},
  {id:'goals',label:'Metas',description:'Objetivos e progresso de longo prazo.',icon:Target},
  {id:'calendar',label:'Agenda',description:'Compromissos em uma visão central.',icon:CalendarDays},
]

export function OnboardingPage(){
 const nav=useNavigate(); const [step,setStep]=useState(0); const [areas,setAreas]=useState<LifeArea[]>([]); const [focus,setFocus]=useState(''); const [goals,setGoals]=useState<string[]>(['']); const [loading,setLoading]=useState(false); const [error,setError]=useState('')
 const toggle=(id:LifeArea)=>setAreas(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])
 async function finish(){ setLoading(true);setError('');try{await completeOnboarding({areas,focus,goals:goals.map(x=>x.trim()).filter(Boolean),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo'});nav('/guide',{replace:true})}catch(e){setError(e instanceof ApiError?e.message:'Não foi possível concluir.')}finally{setLoading(false)} }
 async function skip(){setLoading(true);try{await skipOnboarding();nav('/dashboard',{replace:true})}finally{setLoading(false)}}
 return <main className="min-h-screen bg-app-bg px-4 py-8 text-app-text"><div className="mx-auto max-w-5xl">
  <header className="mb-10 flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid size-11 place-items-center rounded-2xl bg-app-primary text-white"><Activity size={22}/></div><div><b>LifeTracker</b><p className="text-xs text-app-muted">Configure sua experiência</p></div></div><button onClick={skip} disabled={loading} className="text-sm text-app-muted hover:text-app-text">Pular por enquanto</button></header>
  <div className="mb-8 flex gap-2">{[0,1,2].map(i=><div key={i} className={`h-1.5 flex-1 rounded-full ${i<=step?'bg-app-primary':'bg-surface-muted'}`}/>)}</div>
  {step===0&&<section><p className="text-sm font-semibold text-app-primary">PASSO 1 DE 3</p><h1 className="mt-2 text-3xl font-bold">O que você quer controlar?</h1><p className="mt-2 text-app-muted">Escolha as áreas importantes agora. Vamos usar suas escolhas para orientar os primeiros passos. Você poderá usar todas as áreas depois.</p><div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{options.map(o=>{const Icon=o.icon,active=areas.includes(o.id);return <button key={o.id} onClick={()=>toggle(o.id)} className={`relative rounded-2xl border p-5 text-left transition ${active?'border-app-primary bg-app-primary/10':'border-app-border bg-surface hover:border-app-primary/50'}`}><Icon className="mb-4 text-app-primary"/><b>{o.label}</b><p className="mt-1 text-sm text-app-muted">{o.description}</p>{active&&<span className="absolute right-4 top-4 grid size-6 place-items-center rounded-full bg-app-primary text-white"><Check size={14}/></span>}</button>})}</div></section>}
  {step===1&&<section className="max-w-2xl"><p className="text-sm font-semibold text-app-primary">PASSO 2 DE 3</p><h1 className="mt-2 text-3xl font-bold">Qual é seu foco agora?</h1><p className="mt-2 text-app-muted">Conte o que você quer melhorar para orientar seus primeiros passos. Este campo é opcional.</p><textarea aria-label="Seu foco (opcional)" value={focus} onChange={e=>setFocus(e.target.value)} maxLength={160} rows={4} className="mt-7 w-full rounded-2xl border border-app-border bg-surface p-4 outline-none focus:border-app-primary" placeholder="Ex.: organizar minhas finanças e criar uma rotina mais consistente."/><p className="mt-2 text-right text-xs text-app-muted">{focus.length}/160</p></section>}
  {step===2&&<section className="max-w-2xl"><p className="text-sm font-semibold text-app-primary">PASSO 3 DE 3</p><h1 className="mt-2 text-3xl font-bold">Primeiros objetivos</h1><p className="mt-2 text-app-muted">Anote o que você gostaria de alcançar. São apenas ideias: você poderá transformá-las em metas depois, se quiser.</p><div className="mt-7 space-y-3">{goals.map((g,i)=><input aria-label={`Ideia de objetivo ${i+1}`} key={i} value={g} onChange={e=>setGoals(v=>v.map((x,j)=>j===i?e.target.value:x))} maxLength={80} className="w-full rounded-xl border border-app-border bg-surface px-4 py-3 outline-none focus:border-app-primary" placeholder={`Objetivo ${i+1}`}/>)}{goals.length<3&&<button onClick={()=>setGoals(v=>[...v,''])} className="text-sm font-semibold text-app-primary">+ Adicionar objetivo</button>}</div></section>}
  {error&&<p className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}
  <footer className="mt-10 flex items-center justify-between border-t border-app-border pt-6"><button disabled={step===0||loading} onClick={()=>setStep(s=>s-1)} className="rounded-xl px-4 py-2 text-sm disabled:opacity-30">Voltar</button>{step<2?<button disabled={step===0&&areas.length===0} onClick={()=>setStep(s=>s+1)} className="flex items-center gap-2 rounded-xl bg-app-primary px-5 py-3 font-semibold text-white disabled:opacity-40">Continuar <ArrowRight size={18}/></button>:<button disabled={loading} onClick={finish} className="flex items-center gap-2 rounded-xl bg-app-primary px-5 py-3 font-semibold text-white disabled:opacity-50">{loading?'Salvando...':'Conhecer o LifeTracker'} <ArrowRight size={18}/></button>}</footer>
 </div></main>
}
