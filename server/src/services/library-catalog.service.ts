import { z } from 'zod'

const bookSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().min(1).max(1000),
  authors: z.array(z.object({ name: z.string() })),
  languages: z.array(z.string()),
  copyright: z.boolean().nullable(),
})
const catalogSchema = z.object({ count: z.number().int().nonnegative(), next: z.string().nullable(), results: z.array(bookSchema).max(32) })
export const catalogQuery = z.object({ search: z.string().trim().max(100).default(''), topic: z.enum(['all','fiction','poetry','history','science','philosophy']).default('all'), language: z.enum(['pt','en','es','fr','all']).default('pt'), page: z.coerce.number().int().min(1).max(100).default(1) })
export const libraryUpdate = z.object({ progress: z.number().int().min(0).max(100), favorite: z.boolean(), notes: z.string().max(10000), collection:z.string().trim().max(80).optional() })
export const catalogId = z.number().int().positive().max(2147483647)

function normalize(book: z.infer<typeof bookSchema>) {
  if (book.copyright !== false) return null
  return { gutenbergId: book.id, title: book.title, author: book.authors.map(item => item.name).join('; ').slice(0,1000), language: book.languages.join(', ').slice(0,100) }
}
async function request(url: URL) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error', headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error('Catalog unavailable')
  if(!response.body||Number(response.headers.get('content-length')??0)>1_000_000)throw Error('Catalog too large')
  const reader=response.body.getReader(),chunks:Uint8Array[]=[];let size=0
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1_000_000)throw Error('Catalog too large');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
}
export async function searchCatalog(query: z.infer<typeof catalogQuery>) {
  const url = new URL('https://gutendex.com/books/')
  url.searchParams.set('copyright','false')
  if(query.search) url.searchParams.set('search',query.search)
  if(query.topic !== 'all') url.searchParams.set('topic',query.topic)
  url.searchParams.set('page',String(query.page))
  if(query.language !== 'all') url.searchParams.set('languages',query.language)
  const result = catalogSchema.parse(await request(url))
  return { count: result.count, hasNext: !!result.next && query.page < 100, results: result.results.flatMap(item => { const book=normalize(item); return book ? [book] : [] }) }
}
export async function fetchCatalogBook(id: number) {
  return normalize(bookSchema.parse(await request(new URL('https://gutendex.com/books/'+catalogId.parse(id)))))
}
