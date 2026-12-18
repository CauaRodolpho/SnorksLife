import { http } from '@/services/http'
export type FocusCategory='study'|'work'|'personal'
export type FocusSession={id:string;topic:string;category:FocusCategory;targetMinutes:number;startedAt:string;endedAt:string|null}
export type FocusData={active:FocusSession|null;history:FocusSession[];serverNow:string}
export const readFocus=()=>http<FocusData>('/productivity')
export const startFocus=(topic:string,category:FocusCategory,targetMinutes:number)=>http<FocusSession>('/productivity',{method:'POST',body:JSON.stringify({topic,category,targetMinutes})})
export const finishFocus=(id:string)=>http<void>('/productivity/'+encodeURIComponent(id)+'/finish',{method:'POST'})
export const deleteFocus=(id:string)=>http<void>('/productivity/'+encodeURIComponent(id),{method:'DELETE'})
export function secondsBetween(start:string,end:number){return Math.max(0,Math.floor((end-Date.parse(start))/1000))}
export function formatTime(seconds:number){return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}
