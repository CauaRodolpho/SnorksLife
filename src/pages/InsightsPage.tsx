import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowRight, Lightbulb, Sparkles, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Card } from '@/components/ui/Card'
import { getInsights, type Insight } from '@/features/insights/insight.service'

export function InsightsPage(){
  const navigate=useNavigate()
  const [items,setItems]=useState<Insight[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{void getInsights().then(r=>setItems(r.insights)).catch((e:Error)=>setError(e.message)).finally(()=>setLoading(false))},[])
  if(loading)return <div className="py-16 text-center text-app-muted">Analisando seus dados...</div>
  return <div className="space-y-6">
    <div><p className="text-sm font-semibold text-app-primary">Análise local • custo IA zero</p><h1 className="mt-1 flex items-center gap-2 text-3xl font-bold text-app-text"><Lightbulb className="text-app-primary"/>Insights</h1><p className="mt-2 max-w-2xl text-sm text-app-muted">Comparações automáticas entre períodos equivalentes, usando apenas dados reais cadastrados no LifeTracker.</p></div>
    {error&&<div className="rounded-xl border border-app-danger/30 bg-app-danger/10 p-3 text-sm text-app-danger">{error}</div>}
    {items.length===0?<Card className="p-10 text-center"><Sparkles className="mx-auto text-app-muted"/><h2 className="mt-4 font-bold text-app-text">Ainda não há dados suficientes</h2><p className="mt-2 text-sm text-app-muted">Continue registrando sua rotina. O LifeTracker só mostra padrões quando existe uma base mínima para comparação.</p></Card>:
    <div className="grid gap-4 md:grid-cols-2">{items.map(item=><Card key={item.id} className="p-5"><div className="flex items-start gap-3"><div className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.severity==='warning'?'bg-app-danger/10 text-app-danger':item.severity==='positive'?'bg-app-success/10 text-app-success':'bg-app-primary-soft text-app-primary'}`}>{item.severity==='warning'?<AlertTriangle size={19}/>:<TrendingUp size={19}/>}</div><div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-wide text-app-muted">{item.category}</p><h3 className="mt-1 font-bold text-app-text">{item.title}</h3><p className="mt-2 text-sm leading-6 text-app-muted">{item.message}</p><div className="mt-4 flex items-end justify-between gap-3"><div><p className="text-lg font-bold text-app-text">{item.metric}</p>{item.comparison&&<p className="text-xs text-app-muted">{item.comparison}</p>}</div><button onClick={()=>navigate(item.path)} className="flex items-center gap-1 text-sm font-semibold text-app-primary">Ver dados <ArrowRight size={15}/></button></div></div></div></Card>)}</div>}
  </div>
}
