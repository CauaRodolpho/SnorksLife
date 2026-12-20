import {useEffect,useState} from 'react'
import {Link} from 'react-router'
import {Sparkles,ArrowUpRight} from 'lucide-react'
import {Card} from '@/components/ui/Card'
import {getAssistantBriefing,type BriefingPeriod} from './assistant.service'
type Briefing=Awaited<ReturnType<typeof getAssistantBriefing>>
export function AssistantBriefing(){
  const [period,setPeriod]=useState<BriefingPeriod>('day')
  const [data,setData]=useState<Briefing|null>(null)
  const [status,setStatus]=useState<'loading'|'success'|'error'>('loading')
  const [retry,setRetry]=useState(0)
  useEffect(()=>{let active=true;setStatus('loading');setData(null);void getAssistantBriefing(period).then(result=>{if(active){setData(result);setStatus('success')}}).catch(()=>{if(active)setStatus('error')});return()=>{active=false}},[period,retry])
  return <Card className="p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-semibold"><Sparkles size={19} className="text-app-primary"/>Resumo inteligente</h2><div className="flex gap-1 rounded-xl bg-surface-muted p-1">{([['day','24h'],['week','7 dias'],['month','30 dias']] as const).map(([id,label])=><button key={id} aria-pressed={period===id} onClick={()=>setPeriod(id)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${period===id?'bg-surface text-app-primary':'text-app-muted'}`}>{label}</button>)}</div></div>
    <p className="mt-2 text-xs text-app-muted">Histórico dos últimos dias, compromissos futuros e pendências atuais. Sem chamadas ao Gemini.</p>
    {status==='loading'&&<p role="status" className="mt-3 text-sm text-app-muted">Consultando registros...</p>}
    {status==='error'&&<button className="mt-3 text-sm font-semibold text-app-primary" onClick={()=>setRetry(n=>n+1)}>Resumo indisponível. Tentar novamente</button>}
    {data&&<div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{data.items.map(item=><Link key={item.id} to={item.path} className="rounded-xl border border-app-border bg-surface-muted p-3 transition hover:border-app-primary"><div className="flex justify-between gap-2"><h3 className="text-sm font-semibold">{item.title}</h3><ArrowUpRight size={14} className="shrink-0 text-app-primary"/></div><p className="mt-1 text-xs leading-relaxed text-app-muted">{item.description}</p></Link>)}</div>}
  </Card>
}
