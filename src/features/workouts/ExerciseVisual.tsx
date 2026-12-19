import { useEffect,useState } from 'react'
import { Dumbbell } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { exerciseImage, mediaLicense, mediaSource, type ExerciseMedia } from './exercise-media'

export function ExerciseVisual({exercise,compact=false}:{exercise:ExerciseMedia;compact?:boolean}){
  const [pose,setPose]=useState<'relaxation'|'tension'>('relaxation')
  const [failed,setFailed]=useState(false),[playing,setPlaying]=useState(false)
  useEffect(()=>{if(!playing||failed)return;const id=window.setInterval(()=>setPose(p=>p==='relaxation'?'tension':'relaxation'),850);return()=>window.clearInterval(id)},[playing,failed])
  if(!exercise.mediaId||failed)return <div className="grid min-h-24 place-items-center rounded-xl bg-surface-muted p-3 text-center text-app-muted"><div><Dumbbell className="mx-auto mb-2" size={22}/><span className="text-xs">Demonstração ainda indisponível</span></div></div>
  return <div className="space-y-2"><div className={`relative grid place-items-center overflow-hidden rounded-xl bg-white ${compact?'h-32':'aspect-[4/3]'}`}><img loading="lazy" decoding="async" alt={exercise.name+' — '+(pose==='relaxation'?'posição 1':'posição 2')} src={exerciseImage(exercise.mediaId,pose)} onError={()=>setFailed(true)} className="h-full w-full object-contain p-2"/></div><div className="grid grid-cols-2 gap-1"><Button variant="secondary" type="button" className="px-1 text-xs" onClick={()=>{setPlaying(false);setPose(p=>p==='relaxation'?'tension':'relaxation')}}>Posição {pose==='relaxation'?'1':'2'}</Button><Button variant="secondary" type="button" className="px-1 text-xs" onClick={()=>setPlaying(v=>!v)}>{playing?'Pausar':'Alternar'}</Button></div><p className="text-[10px] leading-tight text-app-muted"><a href={mediaSource} target="_blank" rel="noopener noreferrer" className="underline">Everkinetic</a> · <a href={mediaLicense} target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a></p></div>
}
