import { BookOpen } from 'lucide-react'
import type { CatalogBook } from './library.service'
const colors=['from-[#183247] to-[#346b78]','from-[#35273d] to-[#765270]','from-[#36271b] to-[#997549]','from-[#283a2d] to-[#5f8262]','from-[#293248] to-[#536d9b]']
export function BookCover({book}:{book:CatalogBook}){
 return <div aria-label="Capa ilustrativa criada pelo SnorksLife" className={`relative flex aspect-[3/4] min-h-0 w-full flex-col justify-between overflow-hidden rounded-lg bg-gradient-to-br ${colors[book.gutenbergId%colors.length]} p-3 text-white shadow-sm sm:p-4`}><div className="absolute inset-y-0 left-0 w-2 bg-black/20"/><BookOpen size={20} className="opacity-60"/><div className="relative border-y border-white/30 py-3"><p className="line-clamp-5 break-words font-serif text-sm font-bold leading-snug sm:text-lg">{book.title}</p><p className="mt-2 line-clamp-2 text-xs opacity-80">{book.author||'Autor não informado'}</p></div><span className="text-[9px] uppercase tracking-widest opacity-70">Capa ilustrativa</span></div>
}
