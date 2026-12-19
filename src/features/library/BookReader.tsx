import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react'
import { ModalDialog } from '@/components/ui/ModalDialog'
import { Button } from '@/components/ui/Button'
import { useReadingClock } from './useReadingClock'
import { readBook, sourceLink, type CatalogBook,type ReadingUpdate } from './library.service'

export function paginateText(text:string){
  const pages:string[]=[]
  let rest=text.replace(/\r\n/g,'\n').trim()
  while(rest.length>4500){
    const cut=rest.lastIndexOf('\n\n',4500)
    const end=cut>2000?cut:rest.lastIndexOf(' ',4500)>2000?rest.lastIndexOf(' ',4500):4500
    pages.push(rest.slice(0,end).trim());rest=rest.slice(end).trim()
  }
  if(rest)pages.push(rest)
  return pages
}
export function BookReader({book,initialProgress,onClose,onSave}:{book:CatalogBook;initialProgress:number;onClose:()=>void;onSave?:(data:ReadingUpdate)=>Promise<void>}){
  const [text,setText]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true),[page,setPage]=useState(0),[font,setFont]=useState(19),[saving,setSaving]=useState(false),[message,setMessage]=useState('')
  useEffect(()=>{let active=true;setLoading(true);setError('');readBook(book.gutenbergId).then(data=>{if(active){setText(data.text);const n=paginateText(data.text).length;setPage(Math.max(0,Math.min(n-1,Math.ceil(initialProgress*n/100)-1)))}}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Não foi possível carregar o texto.')}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[book.gutenbergId])
  const clock=useReadingClock(!loading&&!error)
  const pages=useMemo(()=>paginateText(text),[text])
  const progress=pages.length?Math.round((page+1)*100/pages.length):0
  async function save(){if(!onSave)return;setSaving(true);setMessage('');const seconds=clock.get();try{await onSave({progress,position:String(page),format:'text',seconds});clock.commit(seconds);setMessage('Progresso e tempo salvos.')}catch(e){setMessage(e instanceof Error?e.message:'Não foi possível salvar.')}finally{setSaving(false)}}
  return <ModalDialog label={'Leitor: '+book.title} onClose={onClose} className="fixed inset-0 z-50 flex justify-center bg-black/60 sm:p-4">
    <div className="flex h-full w-full max-w-3xl flex-col overflow-hidden bg-surface sm:rounded-2xl">
      <header className="flex items-center justify-between gap-3 border-b border-app-border p-4"><div className="min-w-0"><h2 className="truncate font-bold">{book.title}</h2><p className="text-xs text-app-muted">{book.author} · Texto de edição em domínio público</p></div><Button variant="ghost" iconOnly aria-label="Fechar leitor" onClick={onClose}><X size={20}/></Button></header>
      <div className="flex flex-wrap items-center gap-2 border-b border-app-border px-4 py-2"><Button variant="secondary" onClick={()=>setFont(f=>Math.max(14,f-2))}>A−</Button><Button variant="secondary" onClick={()=>setFont(f=>Math.min(30,f+2))}>A+</Button><a className="ml-auto flex items-center gap-1 text-xs font-semibold text-app-primary underline" href={sourceLink(book.gutenbergId)} target="_blank" rel="noopener noreferrer">Fonte oficial <ExternalLink size={13}/></a></div>
      <div key={page} className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-10">{loading?<p role="status">Carregando livro online...</p>:error?<p role="alert" className="text-app-danger">{error}</p>:<article style={{fontSize:font,lineHeight:1.8}} className="mx-auto max-w-2xl whitespace-pre-wrap break-words font-serif">{pages[page]}</article>}</div>
      {!loading&&!error&&pages.length>0&&<footer className="space-y-2 border-t border-app-border p-3"><progress className="h-2 w-full" value={progress} max={100}/><div className="flex items-center justify-between gap-2"><Button variant="secondary" iconOnly aria-label="Página anterior" disabled={page===0} onClick={()=>{setPage(p=>p-1);setMessage('')}}><ArrowLeft size={18}/></Button><p className="text-center text-xs text-app-muted">Página {page+1} / {pages.length} · {progress}%</p><Button variant="secondary" iconOnly aria-label="Próxima página" disabled={page>=pages.length-1} onClick={()=>{setPage(p=>p+1);setMessage('')}}><ArrowRight size={18}/></Button></div>{onSave&&<Button className="w-full" disabled={saving} onClick={()=>void save()}>Salvar progresso</Button>}{message&&<p role="status" className="text-center text-xs">{message}</p>}{!onSave&&<p className="text-center text-xs text-app-muted">Adicione o livro à estante para salvar progresso.</p>}</footer>}
    </div>
  </ModalDialog>
}
