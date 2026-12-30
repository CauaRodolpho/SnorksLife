import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import type { CatalogBook } from './library.service'
import { hasReader } from './reader-books'
const colors=['from-(color:--ds-cover-0) to-(color:--ds-cover-1)','from-(color:--ds-cover-2) to-(color:--ds-cover-3)','from-(color:--ds-cover-4) to-(color:--ds-cover-5)','from-(color:--ds-cover-6) to-(color:--ds-cover-7)','from-(color:--ds-cover-8) to-(color:--ds-cover-9)']
export function BookCover({book,coverId}:{book:CatalogBook;coverId?:number}){
 const [failed,setFailed]=useState(false)
 const src=hasReader(book.gutenbergId)?'/library/covers/'+book.gutenbergId+'.jpg':coverId?'https://covers.openlibrary.org/b/id/'+coverId+'-M.jpg?default=false':null
 if(src&&!failed)return <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md bg-surface-muted shadow-sm"><img alt={'Capa de '+book.title} loading="lazy" decoding="async" referrerPolicy="no-referrer" src={src} onError={()=>setFailed(true)} className="h-full w-full object-cover"/></div>
 return <div aria-label="Capa ilustrativa criada pelo SnorksLife" className={`relative flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-md bg-gradient-to-br ${colors[book.gutenbergId%colors.length]} p-3 text-white shadow-sm sm:p-4`}><div className="absolute inset-y-0 left-0 w-1.5 bg-black/20"/><BookOpen size={19} className="opacity-60"/><div className="relative border-y border-white/30 py-3"><p className="line-clamp-5 break-words font-serif text-sm font-bold leading-snug sm:text-lg">{book.title}</p><p className="mt-2 line-clamp-2 text-xs opacity-80">{book.author||'Autor não informado'}</p></div><span className="text-[9px] uppercase tracking-widest opacity-70">Capa ilustrativa</span></div>
}
