import { z } from 'zod'

// Reviewed Portuguese original-language recordings; additions require source review.
export const audioIds=[13988,13488,11436] as const
export const audioId=z.coerce.number().int().positive().refine(id=>audioIds.some(value=>value===id))
const sectionSchema=z.object({section_number:z.coerce.string(),title:z.string().max(500),listen_url:z.string().max(1500),playtime:z.coerce.number().nonnegative().optional()})
const bookSchema=z.object({id:z.coerce.number(),title:z.string().max(500),language:z.string(),totaltime:z.string(),url_librivox:z.string(),authors:z.array(z.object({first_name:z.string(),last_name:z.string()})),sections:z.array(sectionSchema).max(500)})
const responseSchema=z.object({books:z.array(bookSchema).max(1)})
export function safeAudioUrl(value:string){
  try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(u.hostname==='archive.org'||u.hostname.endsWith('.archive.org'))&&u.pathname.startsWith('/download/')&&u.pathname.toLowerCase().endsWith('.mp3'))return u.toString()}catch{/* reject */}
  return null
}
function sourceUrl(value:string){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='librivox.org'&&!u.username&&!u.password?u.toString():null}catch{return null}}
type AudioResult={id:number;title:string;author:string;duration:string;source:string;tracks:{title:string;url:string;seconds:number|null}[]}
const cache=new Map<number,{expires:number;value:AudioResult}>()
export async function getAudioBook(id:number):Promise<AudioResult>{
  audioId.parse(id);const cached=cache.get(id);if(cached&&cached.expires>Date.now())return cached.value
  const url=new URL('https://librivox.org/api/feed/audiobooks/')
  url.searchParams.set('id',String(id));url.searchParams.set('format','json');url.searchParams.set('extended','1');url.searchParams.set('limit','1')
  const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000),headers:{Accept:'application/json'}})
  if(!res.ok||!res.body||Number(res.headers.get('content-length')??0)>500000)throw Error('Audio unavailable')
  const reader=res.body.getReader();let size=0;const chunks:Uint8Array[]=[]
  try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>500000)throw Error('Response too large');chunks.push(value)}}finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
  const book=responseSchema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8'))).books[0]
  const source=book&&sourceUrl(book.url_librivox)
  if(!book||book.id!==id||book.language!=='Portuguese'||!source)throw Error('Audio unavailable')
  const value={id:book.id,title:book.title,author:book.authors.map(a=>a.first_name+' '+a.last_name).join(', '),duration:book.totaltime,source,tracks:book.sections.flatMap(s=>{const url=safeAudioUrl(s.listen_url);return url?[{title:s.title,url,seconds:s.playtime??null}]:[]})}
  if(!value.tracks.length)throw Error('No tracks')
  cache.set(id,{value,expires:Date.now()+3600000});return value
}
