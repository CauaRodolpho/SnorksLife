import { http } from '@/services/http'
export type CatalogBook={gutenbergId:number;title:string;author:string;language:string}
export type LibraryBook=CatalogBook&{id:string;progress:number;favorite:boolean;notes:string}
export type CatalogResult={count:number;hasNext:boolean;results:CatalogBook[]}
export const listBooks=()=>http<{books:LibraryBook[]}>('/library')
export const searchBooks=(search:string,language:string,page:number,topic='all')=>http<CatalogResult>('/library/catalog?'+new URLSearchParams({search,language,page:String(page),topic}))
export const saveBook=(gutenbergId:number)=>http<LibraryBook>('/library',{method:'POST',body:JSON.stringify({gutenbergId})})
export const updateBook=(book:LibraryBook)=>http<void>('/library/'+encodeURIComponent(book.id),{method:'PUT',body:JSON.stringify({progress:book.progress,favorite:book.favorite,notes:book.notes})})
export const removeBook=(id:string)=>http<void>('/library/'+encodeURIComponent(id),{method:'DELETE'})
export const sourceLink=(id:number)=>'https://www.gutenberg.org/ebooks/'+id

export const readBook=(id:number)=>http<{text:string}>('/library/reader/'+encodeURIComponent(id))
