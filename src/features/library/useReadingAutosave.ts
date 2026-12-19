import {useEffect,useRef,useState} from 'react'
import type {ReadingUpdate} from './library.service'
type Clock={get:()=>number;commit:(seconds:number)=>void}
export function useReadingAutosave(enabled:boolean,data:Omit<ReadingUpdate,'seconds'>,clock:Clock,onSave?: (value:ReadingUpdate)=>Promise<void>){
 const latest=useRef({enabled,data,clock,onSave});latest.current={enabled,data,clock,onSave}
 const pending=useRef<Promise<boolean>|null>(null),last=useRef(''),alive=useRef(true)
 const [saving,setSaving]=useState(false),[message,setMessage]=useState('')
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[])
 async function flush():Promise<boolean>{
  while(pending.current){const ok=await pending.current;if(!ok)return false}
  const current=latest.current
  if(!current.enabled||!current.onSave)return true
  const seconds=current.clock.get(),key=JSON.stringify(current.data)
  if(key===last.current&&seconds<1)return true
  const task=(async()=>{if(alive.current)setSaving(true);try{await current.onSave!({...current.data,seconds});current.clock.commit(seconds);last.current=key;if(alive.current)setMessage('Progresso salvo');return true}catch(e){if(alive.current)setMessage(e instanceof Error?e.message:'Falha ao salvar.');return false}finally{if(alive.current)setSaving(false)}})()
  pending.current=task
  try{return await task}finally{if(pending.current===task)pending.current=null}
 }
 useEffect(()=>{if(!enabled||!onSave)return;const id=window.setTimeout(()=>void flush(),3500);return()=>clearTimeout(id)},[enabled,data.position])
 useEffect(()=>{if(!enabled||!onSave)return;const id=window.setInterval(()=>void flush(),30000);return()=>clearInterval(id)},[enabled])
 async function close(onClose:()=>void){const ok=await flush();if(ok||window.confirm('Não foi possível salvar. Sair sem sincronizar a posição?'))onClose()}
 return {saving,message,flush,close}
}
