import { catalogId } from './library-catalog.service.js'

// Fixed Portuguese original-language editions only; do not accept URLs from users.
const approvedBooks = [{"gutenbergId":55752,"title":"Dom Casmurro","author":"Machado de Assis","language":"pt"},{"gutenbergId":54829,"title":"Memórias Póstumas de Brás Cubas","author":"Machado de Assis","language":"pt"},{"gutenbergId":53101,"title":"A Mão e a Luva","author":"Machado de Assis","language":"pt"},{"gutenbergId":55682,"title":"Quincas Borba","author":"Machado de Assis","language":"pt"},{"gutenbergId":67740,"title":"Iracema","author":"José de Alencar","language":"pt"},{"gutenbergId":57001,"title":"Papéis Avulsos","author":"Machado de Assis","language":"pt"},{"gutenbergId":55797,"title":"Memorial de Aires","author":"Machado de Assis","language":"pt"},{"gutenbergId":56737,"title":"Esaú e Jacó","author":"Machado de Assis","language":"pt"},{"gutenbergId":40409,"title":"Os Maias","author":"Eça de Queirós","language":"pt"},{"gutenbergId":42942,"title":"O Primo Basílio","author":"Eça de Queirós","language":"pt"},{"gutenbergId":3333,"title":"Os Lusíadas","author":"Luís de Camões","language":"pt"},{"gutenbergId":18220,"title":"A Cidade e as Serras","author":"Eça de Queirós","language":"pt"},{"gutenbergId":31971,"title":"O Crime do Padre Amaro","author":"Eça de Queirós","language":"pt"},{"gutenbergId":17515,"title":"A Relíquia","author":"Eça de Queirós","language":"pt"},{"gutenbergId":67724,"title":"O Guarani — volume 1","author":"José de Alencar","language":"pt"},{"gutenbergId":67725,"title":"O Guarani — volume 2","author":"José de Alencar","language":"pt"},{"gutenbergId":67162,"title":"Helena","author":"Machado de Assis","language":"pt"},{"gutenbergId":33056,"title":"Histórias Sem Data","author":"Machado de Assis","language":"pt"},{"gutenbergId":16384,"title":"O Mandarim","author":"Eça de Queirós","language":"pt"},{"gutenbergId":16425,"title":"Amor de Perdição","author":"Camilo Castelo Branco","language":"pt"}]
const approvedIds = new Set(approvedBooks.map(book=>book.gutenbergId))
export function approvedReaderBook(id:number){return approvedBooks.find(book=>book.gutenbergId===id)}
const MAX_BYTES = 2_000_000
const cache = new Map<number,{text:string;expires:number}>()
const inflight = new Map<number,Promise<string>>()
export function isReaderBook(id:number){return approvedIds.has(id)}
export function extractBookText(raw:string){
  const start = raw.match(/^\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*{3}\s*$/im)
  const end = raw.match(/^\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*{3}\s*$/im)
  if(!start||!end||start.index===undefined||end.index===undefined||end.index<=start.index)throw new Error('Unexpected book format')
  const body=raw.slice(start.index+start[0].length,end.index).trim()
  if(body.length<1000)throw new Error('Incomplete book')
  return body
}
async function readBounded(url:string){
  const response=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:'error',headers:{Accept:'text/plain, application/octet-stream'}})
  if(!response.ok||!response.body||Number(response.headers.get('content-length')??0)>MAX_BYTES)throw new Error('Text unavailable')
  const reader=response.body.getReader();let size=0;const decoder=new TextDecoder('utf-8',{fatal:true});let raw=''
  try {for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw new Error('Book too large');raw+=decoder.decode(value,{stream:true})}raw+=decoder.decode();return extractBookText(raw)}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
}
function sources(id:number){
  const archive='https://gutenberg.pglaf.org/cache/epub/'+id+'/pg'+id+'.txt'
  const mirror='https://mirror.cs.odu.edu/gutenberg-epub/'+id+'/pg'+id+'.txt'
  const main='https://mirror.cs.odu.edu/gutenberg/'+String(id).slice(0,-1).split('').join('/')+'/'+id+'/'+id+'-0.txt'
  // A public mirror copy of Dom Casmurro, including Gutenberg's original text markers.
  return id===55752?['https://raw.githubusercontent.com/Insper/cd19/master/aula08_bayes/textos/pg55752_domcasmurro.txt',archive,mirror,main]:[archive,mirror,main]
}
export async function readLibraryBook(id:number){
  catalogId.parse(id);if(!isReaderBook(id))throw new Error('Not approved')
  const found=cache.get(id);if(found&&found.expires>Date.now())return found.text
  const pending=inflight.get(id);if(pending)return pending
  const task=(async()=>{for(const url of sources(id)){try{const text=await readBounded(url);cache.set(id,{text,expires:Date.now()+24*60*60*1000});return text}catch{/* fixed fallback */}}throw new Error('Text unavailable')})()
  inflight.set(id,task);try{return await task}finally{inflight.delete(id)}
}

const EPUB_MAX = 15_000_000
export async function readLibraryEpub(id:number){
  catalogId.parse(id)
  if(!isReaderBook(id))throw new Error('Not approved')
  // Only fixed files from the archive/mirror; never from client-provided URLs.
  for(const url of ['https://gutenberg.pglaf.org/cache/epub/'+id+'/pg'+id+'.epub','https://mirror.cs.odu.edu/gutenberg-epub/'+id+'/pg'+id+'.epub']){
    try{
      const response=await fetch(url,{signal:AbortSignal.timeout(15000),redirect:'error',headers:{Accept:'application/epub+zip, application/octet-stream'}})
      if(!response.ok||!response.body||Number(response.headers.get('content-length')??0)>EPUB_MAX)continue
      const reader=response.body.getReader();let size=0;const chunks:Uint8Array[]=[]
      try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>EPUB_MAX)throw new Error('EPUB too large');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
      const data=Buffer.concat(chunks)
      if(data.length<100||data[0]!==0x50||data[1]!==0x4b)continue
      return data
    }catch{/* try next mirror */}
  }
  throw new Error('EPUB unavailable')
}

export function suggestUnread(ids:number[]){const shelf=new Set(ids);return approvedBooks.find(book=>!shelf.has(book.gutenbergId))}
