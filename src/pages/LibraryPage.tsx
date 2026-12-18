import { useEffect, useState } from 'react'
import { BookOpen, Search, Star, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { listBooks, searchBooks, saveBook, updateBook, removeBook, sourceLink, type LibraryBook, type CatalogResult } from '@/features/library/library.service'

export function LibraryPage(){
  const [books,setBooks]=useState<LibraryBook[]>([])
  const [results,setResults]=useState<CatalogResult|null>(null)
  const [query,setQuery]=useState('')
  const [language,setLanguage]=useState('pt')
  const [page,setPage]=useState(1)
  const [active,setActive]=useState({query:'',language:'pt'})
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [favorites,setFavorites]=useState(false)
  async function load(){try{setBooks((await listBooks()).books);setError('')}catch(e){setError(e instanceof Error?e.message:'Falha ao carregar estante.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])
  async function search(n:number,term=query,lang=language){
    if(!term.trim())return
    setBusy(true);setError('')
    try{setResults(await searchBooks(term.trim(),lang,n));setActive({query:term,language:lang});setPage(n)}catch(e){setError(e instanceof Error?e.message:'Busca indisponível.')}finally{setBusy(false)}
  }
  async function act(fn:()=>Promise<unknown>){setBusy(true);setError('');try{await fn();await load()}catch(e){setError(e instanceof Error?e.message:'Não foi possível salvar.')}finally{setBusy(false)}}
  const visible=books.filter(book=>!favorites||book.favorite)
  return <div className="space-y-6"><header><h1 className="text-3xl font-bold">Biblioteca</h1><p className="mt-2 text-sm text-app-muted">Sua estante, notas e progresso de leitura.</p></header>
    {error&&<p role="alert" className="rounded-xl bg-app-danger/10 p-3 text-app-danger">{error}<Button variant="ghost" onClick={()=>void load()}>Recarregar estante</Button></p>}
    <div className="grid gap-4 sm:grid-cols-3">{[['Livros',books.length],['Favoritos',books.filter(b=>b.favorite).length],['Concluídos',books.filter(b=>b.progress===100).length]].map(([label,value])=><Card key={label} className="p-4"><p className="text-sm text-app-muted">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></Card>)}</div>
    <Card className="p-5"><h2 className="font-semibold">Buscar no catálogo</h2><p className="mt-2 text-xs text-app-muted">Fonte: Gutendex / Project Gutenberg. Verifique os direitos de uso no seu país. A leitura abre na fonte original.</p>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={e=>{e.preventDefault();void search(1)}}><div className="flex-1"><Input label="Título ou autor" value={query} required maxLength={100} onChange={e=>setQuery(e.target.value)}/></div><label className="grid gap-1 text-sm">Idioma<select className="rounded-xl border border-app-border bg-surface p-2.5" value={language} onChange={e=>setLanguage(e.target.value)}>{[['pt','Português'],['en','Inglês'],['es','Espanhol'],['fr','Francês'],['all','Todos']].map(([v,t])=><option key={v} value={v}>{t}</option>)}</select></label><Button type="submit" disabled={busy}><Search size={16}/>Buscar</Button></form>
      {results&&<><p className="mt-4 text-sm text-app-muted">{results.count} resultados informados pela fonte</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{results.results.map(book=><div key={book.gutenbergId} className="rounded-xl border border-app-border p-3"><h3 className="font-medium break-words">{book.title}</h3><p className="mt-1 text-sm text-app-muted">{book.author||'Autor não informado'}</p><Button className="mt-3" variant="secondary" disabled={busy||books.some(b=>b.gutenbergId===book.gutenbergId)} onClick={()=>void act(()=>saveBook(book.gutenbergId))}>{books.some(b=>b.gutenbergId===book.gutenbergId)?'Na estante':'Adicionar à estante'}</Button></div>)}</div>{!results.results.length&&<p className="mt-3 text-sm text-app-muted">Nenhuma obra disponível para esta pesquisa.</p>}<div className="mt-4 flex gap-2"><Button variant="secondary" disabled={busy||page===1} onClick={()=>void search(page-1,active.query,active.language)}>Anterior</Button><Button variant="secondary" disabled={busy||!results.hasNext} onClick={()=>void search(page+1,active.query,active.language)}>Próxima</Button></div></>}
    </Card>
    <section><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-semibold">Minha estante</h2><Button variant="secondary" aria-pressed={favorites} onClick={()=>setFavorites(!favorites)}><Star size={16}/>{favorites?'Ver todos':'Só favoritos'}</Button></div>{loading?<p>Carregando...</p>:!visible.length?<Card className="p-8 text-center text-app-muted"><BookOpen className="mx-auto mb-3"/>Nenhum livro nesta estante.</Card>:<div className="grid gap-4 lg:grid-cols-2">{visible.map(book=><BookEditor key={book.id+':'+book.progress+':'+book.favorite+':'+book.notes} book={book} busy={busy} save={value=>void act(()=>updateBook(value))} remove={()=>{if(window.confirm('Remover este livro e suas notas?'))void act(()=>removeBook(book.id))}}/>)}</div>}</section>
  </div>
}
function BookEditor({book,busy,save,remove}:{book:LibraryBook;busy:boolean;save:(book:LibraryBook)=>void;remove:()=>void}){
  const [draft,setDraft]=useState(book)
  return <Card className="p-5 space-y-3"><h3 className="font-semibold break-words">{book.title}</h3><p className="text-sm text-app-muted">{book.author}</p><a href={sourceLink(book.gutenbergId)} target="_blank" rel="noopener noreferrer" className="inline-block font-semibold text-app-primary underline">Ler na fonte oficial</a><form className="space-y-3" onSubmit={e=>{e.preventDefault();save(draft)}}><Input type="number" min="0" max="100" required label="Progresso (%)" value={draft.progress} onChange={e=>setDraft({...draft,progress:Number(e.target.value)})}/><progress className="w-full" value={draft.progress} max={100}/><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.favorite} onChange={e=>setDraft({...draft,favorite:e.target.checked})}/>Favorito</label><label className="grid gap-1 text-sm">Anotações<textarea className="rounded-xl border border-app-border bg-surface p-3" rows={3} maxLength={10000} value={draft.notes} onChange={e=>setDraft({...draft,notes:e.target.value})}/></label><div className="flex gap-2"><Button disabled={busy} type="submit">Salvar</Button><Button disabled={busy} type="button" variant="ghost" onClick={remove}><Trash2 size={16}/>Excluir</Button></div></form></Card>
}
