import { useEffect,useRef } from 'react'
// Count visible time in the reading view, not proof of attention. Save explicitly.
export function useReadingClock(active:boolean){
 const seconds=useRef(0)
 useEffect(()=>{if(!active)return;let time=performance.now();const tick=window.setInterval(()=>{const now=performance.now();if(document.visibilityState==='visible')seconds.current+=Math.min(2,(now-time)/1000);time=now},1000);return()=>clearInterval(tick)},[active])
 return {get:()=>Math.min(3600,Math.floor(seconds.current)),commit:(amount:number)=>{seconds.current=Math.max(0,seconds.current-amount)}}
}
