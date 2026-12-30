import {cues} from './movement-cues'
import {useEffect,useState} from 'react'
import {Dumbbell,Pause,Play,StepForward} from 'lucide-react'
import {exerciseImage,mediaLicense,mediaSource,type ExerciseMedia} from './exercise-media'
import {frames} from './motion-frames'

export function ExerciseVisual({exercise,compact=false}:{exercise:ExerciseMedia;compact?:boolean}){
  const [step,setStep]=useState(0)
  const [playing,setPlaying]=useState(false)
  const [speed,setSpeed]=useState(1)
  const [failed,setFailed]=useState(false)
  const guide=exercise.motion?frames[exercise.motion]:undefined
  const images=guide??(exercise.mediaId?[exerciseImage(exercise.mediaId,'relaxation'),exerciseImage(exercise.mediaId,'tension')]:[])
  const cycle=images.length===3?[0,1,2,1]:[0,1]
  const position=cycle[step]??0
  useEffect(()=>{
    if(!playing||failed)return
    const id=window.setInterval(()=>setStep(s=>(s+1)%cycle.length),650/speed)
    return()=>window.clearInterval(id)
  },[playing,failed,cycle.length,speed])
  if(!images.length||failed)return <div className="grid min-h-24 place-items-center rounded-xl bg-surface-muted p-3 text-center text-app-muted"><div><Dumbbell className="mx-auto mb-2" size={22}/><span className="text-xs">Demonstração indisponível</span></div></div>
  return <div className="space-y-2">
    <div className={'relative overflow-hidden rounded-xl '+(compact?'h-48 ':'aspect-square ')+(guide?'bg-(color:--ds-exercise)':'bg-white')}>
      <img loading="lazy" decoding="async" alt={exercise.name+' — posição '+(position+1)} src={images[position]} onError={()=>setFailed(true)} className="size-full object-contain p-2"/>
      <span className="absolute bottom-2 right-2 rounded-lg bg-black/60 px-2 py-1 text-[10px] text-white">{position+1}/{images.length}</span>
    </div>
    <div className="flex items-center justify-between gap-1">
      <button type="button" onClick={()=>setPlaying(v=>!v)} className="grid size-10 place-items-center rounded-xl bg-app-primary text-white" aria-label={(playing?'Pausar ':'Reproduzir ')+exercise.name}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>
      <button type="button" className="grid size-10 place-items-center rounded-xl bg-surface-muted" aria-label={'Próxima posição de '+exercise.name} onClick={()=>{setPlaying(false);setStep((position+1)%images.length)}}><StepForward size={17}/></button>
      <button type="button" className="h-10 min-w-9 rounded-xl bg-surface-muted px-1 text-xs font-semibold" aria-label={'Alterar velocidade de '+exercise.name+', atual '+speed+' vezes'} onClick={()=>setSpeed(s=>s===1?1.5:s===1.5?0.5:1)}>{String(speed).replace('.',',')}×</button>
    </div>
    {compact&&<p className="text-sm leading-relaxed text-app-text">{cues[exercise.motion??exercise.mediaId??""]}</p>}
    <p className="text-[10px] leading-snug text-app-muted">{guide&&<><a href="https://github.com/bryllim/workout-guide" className="underline" target="_blank" rel="noreferrer">Bryl Lim</a> · </>}<a href={mediaSource} target="_blank" rel="noreferrer" className="underline">Everkinetic</a> · <a href={mediaLicense} target="_blank" rel="noreferrer" className="underline">CC BY-SA 4.0</a></p>
  </div>
}
