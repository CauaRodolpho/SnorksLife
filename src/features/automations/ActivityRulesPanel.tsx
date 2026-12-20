import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import { http } from '@/services/http'

const path='/assistant/activity-rules'
const labels={pushup:'Flexões',squat:'Agachamentos',study:'Minutos de estudo',pages:'Páginas',book:'Livros concluídos',goal:'Metas concluídas',salary:'Salários'}
type Metric=keyof typeof labels
type Spec={conditions:{metric:Metric;target:number}[];reward:{kind:'task';title:string}|{kind:'save';cents:number}|{kind:'goal';title:string}|{kind:'recommend'}|{kind:'percent';percent:number}}
type Rule={id:string;enabled:boolean;spec:Spec;progress:Partial<Record<Metric,number>>;when:string;then:string}
type Reward={id:string;description:string;cycles:number;cents:number;status:'pending'|'confirmed'|'dismissed'|'task'|'goal'|'recommend';destination:string|null;createdAt:string}
type Data={rules:Rule[];rewards:Reward[];goals:{id:string;name:string;savedCents:number}[]}
const money=(n:number)=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const button='rounded-xl border border-app-border px-3 py-2 text-sm font-medium text-app-text disabled:opacity-50'
const primary='rounded-xl bg-app-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-50'
const field='w-full min-w-0 rounded-xl border border-app-border bg-app-bg p-2 text-app-text'
const statuses={confirmed:'Economia registrada',dismissed:'Dispensado',task:'Tarefa criada',goal:'Meta criada',recommend:'Livro sugerido',pending:'Aguardando confirmação'}

export function ActivityRulesPanel(){
  const [data,setData]=useState<Data>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [edit,setEdit]=useState<Rule|'new'|null>(null)
  const [targets,setTargets]=useState<Record<string,string>>({})
  async function refresh(){
    setError('')
    try{setData(await http<Data>(path))}catch(e){setError(e instanceof Error?e.message:'Erro ao carregar regras.')}
  }
  useEffect(()=>{void refresh()},[])
  async function send(url:string,method:string,body?:unknown){
    setBusy(true);setError('')
    try{
      await http(path+url,{method,body:JSON.stringify(body)})
      setEdit(null)
      await refresh()
    }catch(e){setError(e instanceof Error?e.message:'Não foi possível salvar.')}
    finally{setBusy(false)}
  }
  const pending=data?.rewards.filter(r=>r.status==='pending')??[]
  const history=data?.rewards.filter(r=>r.status!=='pending')??[]
  return <Card className="space-y-4 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold text-app-text">Atividades e recompensas</h2>
      <button className={primary} disabled={busy} onClick={()=>setEdit('new')}>Nova regra</button></div>
    <p className="text-sm text-app-muted">Contam séries concluídas ao salvar um novo treino, páginas registradas na Biblioteca e minutos completos de sessões de estudo encerradas. Para salários, registre uma entrada em Finanças com a categoria “Salário”. Livros e metas contam ao passar para concluído. Editar ou excluir um treino anterior não recalcula o progresso.</p>
    {error&&<p role="alert" className="text-sm text-app-danger">{error} <button onClick={()=>void refresh()} className="underline">Atualizar</button></p>}
    {edit&&<form key={edit==='new'?'new':edit.id} className="grid gap-3 rounded-2xl border border-app-border p-4 text-sm text-app-text" onSubmit={e=>{
      e.preventDefault()
      const form=new FormData(e.currentTarget)
      const conditions=(Object.keys(labels) as Metric[]).map(metric=>({metric,target:Number(form.get(metric))})).filter(c=>c.target>0)
      const title=String(form.get('title')??'').trim()
      const cents=Math.round(Number(form.get('value'))*100)
      const percent=Number(form.get('percent'))
      const goalTitle=String(form.get('goalTitle')??'').trim()
      const recommend=form.has('recommend')
      if(percent&&(conditions.length!==1||conditions[0]?.metric!=='salary'||conditions[0].target!==1)){setError('Para usar porcentagem, preencha apenas Salários com 1.');return}
      if(!conditions.length||[title,cents,percent,goalTitle,recommend].filter(Boolean).length!==1){setError('Preencha ao menos uma condição e escolha apenas uma recompensa.');return}
      const spec:Spec={conditions,reward:percent?{kind:'percent',percent}:goalTitle?{kind:'goal',title:goalTitle}:recommend?{kind:'recommend'}:title?{kind:'task',title}:{kind:'save',cents}}
      const summary=conditions.map(c=>c.target+' '+labels[c.metric]).join(' + ')+' → '+(title||(goalTitle?'Criar meta '+goalTitle:recommend?'Recomendar livro':percent?'Reservar '+percent+'%':'Confirmar '+money(cents)))
      if(window.confirm(summary+(edit==='new'?'\nAtivar regra?':'\nSalvar e reiniciar a contagem? Pendências anteriores serão mantidas.'))){
        if(edit==='new')void send('','POST',spec)
        else void send('/'+edit.id,'PATCH',{spec})
      }
    }}>
      <strong>O ciclo termina quando todas as condições preenchidas forem atingidas.</strong>
      <div className="grid grid-cols-2 gap-3">{(Object.keys(labels) as Metric[]).map(metric=><label key={metric}>{labels[metric]}<input type="number" min="1" max="10000" className={field} name={metric} placeholder="Opcional" defaultValue={edit==='new'?undefined:edit.spec.conditions.find(c=>c.metric===metric)?.target}/></label>)}</div>
      <strong>Escolha uma recompensa</strong>
      <label>Valor para guardar (R$)<input name="value" className={field} type="number" min="0.01" max="100000" step="0.01" defaultValue={edit!=='new'&&edit.spec.reward.kind==='save'?edit.spec.reward.cents/100:undefined}/></label>
      <label>Ou título da tarefa<input className={field} name="title" minLength={2} maxLength={120} defaultValue={edit!=='new'&&edit.spec.reward.kind==='task'?edit.spec.reward.title:undefined}/></label>
      <label>Ou porcentagem por salário (1 a 100%)<input type="number" min="1" max="100" className={field} name="percent" defaultValue={edit!=='new'&&edit.spec.reward.kind==='percent'?edit.spec.reward.percent:undefined}/></label>
      <label>Ou título da próxima meta<input name="goalTitle" className={field} minLength={2} maxLength={100} defaultValue={edit!=='new'&&edit.spec.reward.kind==='goal'?edit.spec.reward.title:undefined}/></label>
      <label><input type="checkbox" name="recommend" defaultChecked={edit!=='new'&&edit.spec.reward.kind==='recommend'}/> Ou recomendar um livro</label>
      <div className="flex flex-wrap gap-2"><button className={primary} disabled={busy}>Revisar regra</button><button className={button} type="button" onClick={()=>setEdit(null)}>Cancelar</button></div>
    </form>}
    {pending.map(r=><div key={r.id} className="space-y-3 rounded-2xl border border-app-primary/40 bg-app-primary-soft p-4 text-sm text-app-text">
      <strong>Você guardou {money(r.cents)}?</strong>
      <p>{r.cycles} ciclo(s) · {r.description}</p>
      <p>Confirme apenas o que já separou. O valor será somado à meta escolhida, sem transferência bancária.</p>
      <select className={field} aria-label="Destino da economia" value={targets[r.id]??''} onChange={e=>setTargets({...targets,[r.id]:e.target.value})}>
        <option value="">Escolher cofrinho</option>{data?.goals.map(g=><option key={g.id} value={g.id}>{g.name} · {money(g.savedCents)}</option>)}
      </select>
      <Link to="/finance-planning" className="block underline">Criar meta de economia</Link>
      <div className="flex flex-wrap gap-2"><button disabled={busy||!targets[r.id]} className={primary} onClick={()=>{if(window.confirm('Somar '+money(r.cents)+' a '+data?.goals.find(g=>g.id===targets[r.id])?.name+'?'))void send('/rewards/'+r.id,'POST',{decision:'confirm',goalId:targets[r.id],cents:r.cents})}}>Confirmar valor guardado</button>
        <button className={button} disabled={busy} onClick={()=>{if(window.confirm('Dispensar esta pendência sem registrar dinheiro?'))void send('/rewards/'+r.id,'POST',{decision:'dismiss'})}}>Dispensar</button></div>
    </div>)}
    {data?.rules.map(rule=><div key={rule.id} className="space-y-3 rounded-2xl border border-app-border p-4 text-sm text-app-text">
      <strong>{rule.enabled?'Ativa':'Pausada'} · {rule.when}</strong><p>{rule.then}</p>
      {rule.spec.conditions.map(c=><label key={c.metric} className="block">{labels[c.metric]} · {rule.progress[c.metric]??0}/{c.target}<progress className="block h-2 w-full accent-app-primary" max={c.target} value={rule.progress[c.metric]??0}/></label>)}
      <div className="flex flex-wrap gap-2">
        <button className={button} disabled={busy} onClick={()=>void send('/'+rule.id,'PATCH',{enabled:!rule.enabled})}>{rule.enabled?'Pausar':'Retomar'}</button>
        <button className={button} disabled={busy} onClick={()=>setEdit(rule)}>Editar</button>
        <button className={button} disabled={busy} onClick={()=>{if(window.confirm('Excluir regra? Histórico e pendências serão preservados.'))void send('/'+rule.id,'DELETE')}}>Excluir</button>
      </div>
    </div>)}
    {!!history.length&&<details className="text-sm text-app-text"><summary className="cursor-pointer">Histórico recente</summary>{history.map(r=><p className="border-b border-app-border py-3" key={r.id}>{new Date(r.createdAt).toLocaleDateString('pt-BR')} · {statuses[r.status]} {r.destination&&'em '+r.destination} · {r.cycles} ciclo(s) · {r.description}</p>)}</details>}
  </Card>
}
