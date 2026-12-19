import {useEffect,useRef,useState} from 'react'
import { ArrowLeft,ArrowRight,Bookmark,BookOpen,X } from 'lucide-react'
import ePub,{type Book,type Rendition,type Location,type NavItem} from 'epubjs'
import { ModalDialog } from '@/components/ui/ModalDialog'
import { Button } from '@/components/ui/Button'
import { fetchEpub,type CatalogBook,type ReadingUpdate } from './library.service'
import { validateEpubArchive } from './epub-validation'
import { useReadingClock } from './useReadingClock'

type Props={book?:CatalogBook;file?:File;position?:string|null;onClose:()=>void;onText?:()=>void;onSave?:(data:ReadingUpdate)=>Promise<void>}
const flatten=(items:NavItem[]):NavItem[]=>items.flatMap(i=>[i,...flatten(i.subitems??[])])
export default function EpubReader({book,file,position,onClose,onText,onSave}:Props){
 const host=useRef<HTMLDivElement>(null),rendition=useRef<Rendition|null>(null),bookRef=useRef<Book|null>(null)
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[toc,setToc]=useState<NavItem[]>([]),[cfi,setCfi]=useState(''),[progress,setProgress]=useState(0),[font,setFont]=useState(100),[theme,setTheme]=useState('paper'),[saving,setSaving]=useState(false),[notice,setNotice]=useState(''),[atStart,setAtStart]=useState(true),[atEnd,setAtEnd]=useState(false)
 const clock=useReadingClock(!loading&&!error)
 const title=book?.title??file?.name??'EPUB'
 useEffect(()=>{let active=true;let instance:Book|null=null;let view:Rendition|null=null
  async function open(){
   const bytes=file?await file.arrayBuffer():await fetchEpub(book!.gutenbergId)
   validateEpubArchive(bytes);if(!active||!host.current)return
   instance=ePub(bytes,{replacements:'blobUrl'});bookRef.current=instance
   await instance.ready;if(!active||!host.current)return
   setToc(flatten(instance.navigation.toc).slice(0,500))
   view=instance.renderTo(host.current,{width:'100%',height:'100%',spread:'none',flow:'paginated',allowScriptedContent:false});rendition.current=view
   view.themes.register('paper',{'body':{'background':'#fffdf7','color':'#292522','font-family':'Georgia, serif','line-height':'1.65'}})
   view.themes.register('night',{'body':{'background':'#16191e','color':'#dce1e8','font-family':'Georgia, serif','line-height':'1.65'},'a':{'color':'#87abff'}})
   view.themes.select('paper')
   const current=view
   current.on('relocated',(loc:Location)=>{if(!active)return;setCfi(loc.start.cfi);setAtStart(loc.atStart);setAtEnd(loc.atEnd);if(loc.atEnd)setProgress(100);else {const p=instance!.locations.length()>0?instance!.locations.percentageFromCfi(loc.start.cfi):(loc.start.index+1)/Math.max(1,instance!.spine.last().index+1);setProgress(Math.max(0,Math.min(99,Math.round((Number.isFinite(p)?p:0)*100))))}})
   try{await view.display(position?.startsWith('epubcfi(')?position:undefined)}catch{await view.display()}
   if(active)setLoading(false)
   void instance.locations.generate(1000).catch(()=>{})
  }
  void open().catch(e=>{if(active){setError(e instanceof Error?e.message:'Não foi possível abrir o EPUB.');setLoading(false)}})
  return()=>{active=false;try{view?.destroy();instance?.destroy()}catch{/* cleanup */}rendition.current=null;bookRef.current=null}
 },[book?.gutenbergId,file])
 function navigate(direction:'prev'|'next'){setNotice('');void rendition.current?.[direction]().catch(()=>setNotice('Não foi possível mudar de página.'))}
 async function save(){if(!onSave||!cfi)return;setSaving(true);setNotice('');const seconds=clock.get();try{await onSave({progress,position:cfi,format:'epub',seconds});clock.commit(seconds);setNotice('Marcador e tempo salvos.')}catch(e){setNotice(e instanceof Error?e.message:'Não foi possível salvar.')}finally{setSaving(false)}}
 return <ModalDialog label={'Leitor EPUB: '+title} onClose={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 sm:p-4"><div className="flex h-full w-full max-w-4xl flex-col overflow-hidden bg-surface sm:rounded-2xl"><header className="flex items-center justify-between gap-2 border-b border-app-border p-4"><div className="min-w-0"><h2 className="truncate font-semibold">{title}</h2><p className="text-xs text-app-muted">Leitor EPUB · {file?'arquivo local':'texto da edição original'}</p></div><Button variant="ghost" iconOnly aria-label="Fechar leitor" onClick={onClose}><X size={20}/></Button></header><div className="flex flex-wrap items-center gap-2 border-b border-app-border p-2 sm:px-4"><Button variant="secondary" disabled={loading||!!error} onClick={()=>{const n=Math.max(80,font-10);setFont(n);rendition.current?.themes.fontSize(n+'%')}}>A−</Button><Button variant="secondary" disabled={loading||!!error} onClick={()=>{const n=Math.min(180,font+10);setFont(n);rendition.current?.themes.fontSize(n+'%')}}>A+</Button><Button variant="secondary" disabled={loading||!!error} onClick={()=>{const t=theme==='paper'?'night':'paper';setTheme(t);rendition.current?.themes.select(t)}}>{theme==='paper'?'Escuro':'Claro'}</Button>{toc.length>0&&<select aria-label="Ir para capítulo" className="min-w-0 max-w-full rounded-lg border border-app-border bg-surface p-2 text-sm" value="" onChange={e=>{if(e.target.value)void rendition.current?.display(e.target.value).catch(()=>setNotice('Capítulo indisponível.'))}}><option value="">Capítulos</option>{toc.map((item,i)=><option key={i} value={item.href}>{item.label}</option>)}</select>}{onText&&<Button variant="ghost" onClick={onText}>Modo texto</Button>}</div><div className="relative min-h-0 flex-1 overflow-hidden" style={{background:theme==='paper'?'#fffdf7':'#16191e'}}><div ref={host} className="h-full w-full"/>{(loading||error)&&<div className="absolute inset-0 grid place-items-center bg-surface p-6 text-center"><div><BookOpen className="mx-auto mb-3"/><p role={error?'alert':'status'}>{error||'Preparando o livro...'}</p>{error&&onText&&<Button className="mt-4" onClick={onText}>Ler em texto</Button>}</div></div>}</div><footer className="space-y-2 border-t border-app-border p-3"><progress className="h-2 w-full" value={progress} max={100}/><div className="flex items-center gap-2"><Button variant="secondary" iconOnly aria-label="Página anterior" disabled={loading||!!error||atStart} onClick={()=>navigate('prev')}><ArrowLeft size={18}/></Button><p className="flex-1 text-center text-xs text-app-muted">{progress}% lido</p><Button variant="secondary" iconOnly aria-label="Próxima página" disabled={loading||!!error||atEnd} onClick={()=>navigate('next')}><ArrowRight size={18}/></Button>{onSave&&<Button disabled={loading||!!error||saving||!cfi} onClick={()=>void save()}><Bookmark size={16}/>Salvar</Button>}</div>{notice&&<p role="status" className="text-center text-xs">{notice}</p>}{file&&<p className="text-xs text-app-muted">O arquivo fica neste dispositivo. O progresso não é sincronizado.</p>}</footer></div></ModalDialog>
}
