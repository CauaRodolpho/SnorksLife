import { http } from '@/services/http'
export type CatalogBook={gutenbergId:number;title:string;author:string;language:string}
export type LibraryBook=CatalogBook&{id:string;progress:number;favorite:boolean;notes:string;collection?:string;readerPosition?:string|null;readerFormat?:'text'|'epub'|null;readingSeconds?:number;audioChapter?:number|null;audioSeconds?:number|null;lastReadAt?:string|null}
export type CatalogResult={count:number;hasNext:boolean;results:CatalogBook[]}
export const listBooks=()=>http<{books:LibraryBook[]}>('/library')
export const searchBooks=(search:string,language:string,page:number,topic='all')=>http<CatalogResult>('/library/catalog?'+new URLSearchParams({search,language,page:String(page),topic}))
export const saveBook=(gutenbergId:number)=>http<LibraryBook>('/library',{method:'POST',body:JSON.stringify({gutenbergId})})
export const updateBook=(book:LibraryBook)=>http<void>('/library/'+encodeURIComponent(book.id),{method:'PUT',body:JSON.stringify({progress:book.progress,favorite:book.favorite,notes:book.notes,collection:book.collection})})
export const removeBook=(id:string)=>http<void>('/library/'+encodeURIComponent(id),{method:'DELETE'})
export const sourceLink=(id:number)=>'https://www.gutenberg.org/ebooks/'+id

export const readBook=(id:number)=>http<{text:string}>('/library/reader/'+encodeURIComponent(id))

export type ReadingUpdate={progress:number;position:string|null;format:'text'|'epub';seconds:number}
export const recordReading=(id:string,data:ReadingUpdate)=>http<void>('/library/'+encodeURIComponent(id)+'/reading',{method:'PATCH',body:JSON.stringify(data)})
export async function fetchEpub(id:number){const url=(import.meta.env.VITE_API_URL??'http://localhost:3333/api')+'/library/epub/'+id;const response=await fetch(url,{credentials:'include',signal:AbortSignal.timeout(40000)});if(!response.ok)throw Error('Não foi possível carregar o EPUB. Experimente a leitura em texto.');return response.arrayBuffer()}
export type AudioBook={id:number;title:string;author:string;duration:string;source:string;tracks:{title:string;url:string;seconds:number|null}[]}
export const fetchAudio=(id:number)=>http<AudioBook>('/library/audio/'+id)

export type BookMetadata={coverId:number|null;year:number|null;url:string}
export const getBookMetadata=(id:number)=>http<{metadata:BookMetadata|null}>('/library/metadata/'+id)

export const saveAudioPosition=(id:string,chapter:number,seconds:number)=>http<void>('/library/'+encodeURIComponent(id)+'/audio',{method:'PATCH',body:JSON.stringify({chapter,seconds})})
