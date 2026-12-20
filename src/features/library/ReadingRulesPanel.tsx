import { useEffect, useRef, useState } from 'react'
import { BookOpen, Power, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/Card'
import { http } from '@/services/http'
type Rule={id:string;pages:number;taskTitle:string;remainder:number;isEnabled:boolean}
type Data={rules:Rule[];totalPages:number}
export function ReadingRulesPanel({manage=false}:{manage?:boolean}){
  const [data,setData]=useState<Data|null>(null)
  const [pages,setPages]=useState('')
  const [busy,setBusy]=useState(false)
  const [status,setStatus]=useState('')
  const [error,setError]=useState('')
  const pending=useRef<{id:string;pages:number}|null>(null)
  async function load(){try{setData(await http<Data>('/library/reading-rules'))}catch(e){setError(e instanceof Error?e.message:'Falha ao carregar regras.')}}
  useEffect(()=>{void load()},[])
  async function log(e:React.FormEvent){
    e.preventDefault();if(busy)return
    const count=Number(pages)
    if(!Number.isInteger(count)||count<1||count>500)return
    setBusy(true);setError('');setStatus('')
    try{
      if(pending.current?.pages!==count)pending.current={id:crypto.randomUUID(),pages:count}
      const result=await http<{pages:number;tasksCreated:number;duplicate:boolean}>('/library/reading-pages',{method:'POST',body:JSON.stringify({requestId:pending.current.id,pages:count})})
      pending.current=null;setPages('')
      setStatus(`${result.pages} páginas registradas. ${result.tasksCreated} tarefa(s) gerada(s).`);await load()
    }catch(e){setError(e instanceof Error?e.message:'Falha ao registrar. Tente novamente com o mesmo número.')}
    finally{setBusy(false)}
  }
  async function change(rule:Rule,remove=false){
    if(busy||(remove&&!window.confirm('Excluir esta regra? Tarefas já criadas permanecerão.')))return
    setBusy(true);setError('')
    try{await http<void>('/library/reading-rules/'+encodeURIComponent(rule.id),{method:remove?'DELETE':'PATCH',...(remove?{}:{body:JSON.stringify({isEnabled:!rule.isEnabled})})});await load()}
    catch(e){setError(e instanceof Error?e.message:'Falha ao alterar regra.')}
    finally{setBusy(false)}
  }
  return <Card className="space-y-4 p-4 sm:p-5">
    <div className="flex items-center gap-2"><BookOpen size={20} className="text-app-primary"/><h2 className="font-bold">Leitura conectada</h2></div>
    <p className="text-sm text-app-muted">Registre páginas realmente lidas, de livros físicos ou digitais. A contagem das regras começa na ativação e não usa estimativas de porcentagem do leitor.</p>
    {data&&<p className="text-sm"><strong>{data.totalPages}</strong> páginas registradas</p>}
    {!manage&&<form onSubmit={log} className="flex flex-wrap items-end gap-2"><label className="min-w-28 flex-1 text-sm">Novas páginas<input required min={1} max={500} type="number" value={pages} onChange={e=>setPages(e.target.value)} className="mt-1 block w-full rounded-xl border border-app-border bg-app-bg p-3" disabled={busy}/></label><button disabled={busy||!pages} className="min-h-11 rounded-xl bg-app-primary px-4 text-sm font-semibold text-white disabled:opacity-50">Registrar leitura</button></form>}
    {status&&<p role="status" className="text-sm text-app-success">{status}</p>}{error&&<p role="alert" className="text-sm text-app-danger">{error} <button type="button" onClick={()=>void load()} className="underline">Atualizar</button></p>}
    {data?.rules.map(rule=><div key={rule.id} className="space-y-2 rounded-xl border border-app-border p-3"><p className="font-medium">{rule.taskTitle}</p><p className="text-xs text-app-muted">A cada {rule.pages} páginas · {rule.isEnabled?'Ativa':'Pausada'}</p><progress value={rule.remainder} max={rule.pages} className="h-2 w-full"/><p className="text-xs text-app-muted">{rule.remainder}/{rule.pages} páginas para a próxima tarefa</p>{manage&&<div className="flex flex-wrap gap-2"><button disabled={busy} onClick={()=>void change(rule)} className="flex items-center gap-2 rounded-xl border border-app-border p-2 text-sm"><Power size={15}/>{rule.isEnabled?'Pausar':'Ativar'}</button><button disabled={busy} onClick={()=>void change(rule,true)} className="flex items-center gap-2 rounded-xl border border-app-border p-2 text-sm text-app-danger"><Trash2 size={15}/>Excluir</button></div>}</div>)}
    <div className="flex flex-wrap gap-3 text-sm font-semibold text-app-primary"><Link to="/assistant">Criar regra com o assistente →</Link>{manage?<Link to="/library">Registrar páginas →</Link>:<Link to="/automations">Gerenciar regras →</Link>}</div>
  </Card>
}
