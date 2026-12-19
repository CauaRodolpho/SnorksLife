import { z } from 'zod'
const schema=z.object({docs:z.array(z.object({key:z.string(),title:z.string(),cover_i:z.number().int().positive().optional(),first_publish_year:z.number().int().optional()})).max(3)})
type Metadata={coverId:number|null;year:number|null;url:string}|null
const cache=new Map<number,{value:Metadata;expires:number}>()
let lastRequest=0
export async function lookupMetadata(book:{gutenbergId:number;title:string;author:string}):Promise<Metadata>{
 const cached=cache.get(book.gutenbergId);if(cached&&cached.expires>Date.now())return cached.value
 if(Date.now()-lastRequest<1000)throw Error('Rate limited')
 lastRequest=Date.now()
 const url=new URL('https://openlibrary.org/search.json');url.searchParams.set('title',book.title.slice(0,160));url.searchParams.set('author',book.author.slice(0,160));url.searchParams.set('limit','3');url.searchParams.set('fields','key,title,cover_i,first_publish_year')
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(8000),headers:{Accept:'application/json','User-Agent':'SnorksLife Library (https://github.com/CauaRodolpho/SnorksLife)'}})
 if(!r.ok)throw Error('Metadata unavailable')
 const data=schema.parse(await r.json())
 const match=data.docs.find(d=>/^\/works\/OL[0-9]+W$/.test(d.key))
 const value=match?{coverId:match.cover_i??null,year:match.first_publish_year??null,url:'https://openlibrary.org'+match.key}:null
 if(cache.size>=100)cache.delete(cache.keys().next().value!)
 cache.set(book.gutenbergId,{value,expires:Date.now()+86400000});return value
}
