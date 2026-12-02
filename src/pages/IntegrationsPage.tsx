import { useEffect,useMemo,useState } from 'react'
import { ArrowRight,Link2,Plus,Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import { createIntegration,deleteIntegration,listIntegrationOptions,listIntegrations,type EntityType,type IntegrationOption,type LifeLink } from '@/features/integrations/integration.service'

const typeLabel:Record<EntityType,string>={goal:'Meta',task:'Tarefa',habit:'Hábito',workout:'Treino',event:'Evento',finance:'Financeiro'}

export function IntegrationsPage(){
  const[options,setOptions]=useState<IntegrationOption[]>([])
  const[links,setLinks]=useState<LifeLink[]>([])
  const[loading,setLoading]=useState(true)
  const[error,setError]=useState('')
  const[sourceType,setSourceType]=useState<EntityType>('goal')
  const[targetType,setTargetType]=useState<EntityType>('task')
  const[sourceId,setSourceId]=useState('')
  const[targetId,setTargetId]=useState('')
  const[label,setLabel]=useState('')
  const[saving,setSaving]=useState(false)

  async function load(){try{setError('');const[o,l]=await Promise.all([listIntegrationOptions(),listIntegrations()]);setOptions(o.options);setLinks(l.links)}catch(e){setError(e instanceof Error?e.message:'Falha ao carregar conexões.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])
  const sourceOptions=useMemo(()=>options.filter(x=>x.type===sourceType),[options,sourceType])
  const targetOptions=useMemo(()=>options.filter(x=>x.type===targetType),[options,targetType])
  useEffect(()=>setSourceId(sourceOptions[0]?.id??''),[sourceType,options])
  useEffect(()=>setTargetId(targetOptions[0]?.id??''),[targetType,options])

  async function submit(e:React.FormEvent){e.preventDefault();if(!sourceId||!targetId)return;setSaving(true);try{await createIntegration({sourceType,sourceId,targetType,targetId,label:label||undefined});setLabel('');await load()}catch(e){setError(e instanceof Error?e.message:'Não foi possível conectar.')}finally{setSaving(false)}}

  if(loading)return <div className="py-16 text-center text-app-muted">Carregando conexões...</div>
  return <div className="space-y-6">
    <div><p className="text-sm font-semibold text-app-primary">VIDA CONECTADA</p><h1 className="mt-1 flex items-center gap-2 text-3xl font-bold text-app-text"><Link2 className="text-app-primary"/>Vínculos entre registros</h1><p className="mt-2 max-w-2xl text-sm text-app-muted">Relacione registros de áreas diferentes sem duplicar informações. Ex.: uma meta pode estar ligada às tarefas, hábitos e treinos que contribuem para ela.</p></div>
    {error&&<div className="rounded-xl border border-app-danger/30 bg-app-danger/10 p-3 text-sm text-app-danger">{error}</div>}
    <Card>
      <form onSubmit={submit} className="grid gap-4 p-5 lg:grid-cols-[1fr_1fr_auto]">
        <div><label className="text-sm font-semibold text-app-text">Origem</label><div className="mt-2 grid grid-cols-[120px_1fr] gap-2"><select value={sourceType} onChange={e=>setSourceType(e.target.value as EntityType)} className="rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-sm text-app-text">{Object.entries(typeLabel).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><select value={sourceId} onChange={e=>setSourceId(e.target.value)} className="min-w-0 rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-sm text-app-text">{sourceOptions.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></div></div>
        <div><label className="text-sm font-semibold text-app-text">Destino</label><div className="mt-2 grid grid-cols-[120px_1fr] gap-2"><select value={targetType} onChange={e=>setTargetType(e.target.value as EntityType)} className="rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-sm text-app-text">{Object.entries(typeLabel).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><select value={targetId} onChange={e=>setTargetId(e.target.value)} className="min-w-0 rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-sm text-app-text">{targetOptions.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></div></div>
        <button disabled={saving||!sourceId||!targetId} className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-app-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"><Plus size={16}/>Conectar</button>
        <div className="lg:col-span-3"><label className="text-sm font-semibold text-app-text">Rótulo opcional</label><input value={label} onChange={e=>setLabel(e.target.value)} maxLength={100} placeholder="Ex.: contribui para, depende de, faz parte de..." className="mt-2 w-full rounded-xl border border-app-border bg-app-bg px-3 py-2.5 text-sm text-app-text"/></div>
      </form>
    </Card>
    <div>
      <div className="mb-3"><h2 className="font-bold text-app-text">Mapa de conexões</h2><p className="text-xs text-app-muted">{links.length} conexão(ões) cadastrada(s)</p></div>
      {links.length===0?<Card className="p-10 text-center"><Link2 className="mx-auto text-app-muted"/><p className="mt-3 font-semibold text-app-text">Nenhuma conexão ainda</p><p className="mt-1 text-sm text-app-muted">Conecte uma meta a uma tarefa, hábito, treino, evento ou movimentação.</p></Card>:<div className="grid gap-3 lg:grid-cols-2">{links.map(link=><Card key={link.id} className="p-4"><div className="flex items-center gap-3"><Link to={link.source.path} className="min-w-0 flex-1 rounded-xl bg-surface-muted p-3"><p className="text-[10px] font-bold uppercase text-app-primary">{typeLabel[link.source.type]}</p><p className="mt-1 truncate text-sm font-semibold text-app-text">{link.source.title}</p></Link><ArrowRight size={18} className="shrink-0 text-app-muted"/><Link to={link.target.path} className="min-w-0 flex-1 rounded-xl bg-surface-muted p-3"><p className="text-[10px] font-bold uppercase text-app-primary">{typeLabel[link.target.type]}</p><p className="mt-1 truncate text-sm font-semibold text-app-text">{link.target.title}</p></Link><button onClick={()=>void deleteIntegration(link.id).then(load)} className="shrink-0 rounded-lg p-2 text-app-muted hover:bg-surface-muted hover:text-app-danger"><Trash2 size={15}/></button></div>{link.label&&<p className="mt-3 text-xs text-app-muted">Relação: <strong className="text-app-text">{link.label}</strong></p>}</Card>)}</div>}
    </div>
  </div>
}
