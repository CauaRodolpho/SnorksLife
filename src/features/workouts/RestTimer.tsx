import { useEffect, useState } from 'react'
import { Timer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { restSeconds } from './workout-session'

export function RestTimer({customSeconds=[]}:{customSeconds?:number[]}) {
  const [deadline, setDeadline] = useState<number | null>(null)
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (deadline === null) return
    const tick = () => {
      const remaining = restSeconds(deadline, Date.now())
      setSeconds(remaining)
      if (!remaining) setDeadline(null)
    }
    tick()
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [deadline])

  function start(duration: number) {
    setSeconds(duration)
    setDeadline(Date.now() + duration * 1000)
  }

  return <section aria-label="Cronômetro de descanso" className="rounded-2xl border border-app-border bg-surface-muted/40 p-4">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-sm font-semibold"><Timer size={18}/> Descanso</div>
      <output aria-label="Tempo restante" aria-live="off" className="font-mono text-2xl font-semibold tabular-nums">{Math.floor(seconds / 60).toString().padStart(2,'0')}:{(seconds % 60).toString().padStart(2,'0')}</output>
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      {[...new Set([30,60,90,120,...customSeconds.filter(v=>v>0)])].sort((a,b)=>a-b).map(value => <Button key={value} type="button" variant="secondary" onClick={() => start(value)}>{value}s</Button>)}
      <Button type="button" variant="ghost" disabled={deadline === null} onClick={() => { setDeadline(null); setSeconds(0) }}>Zerar</Button>
    </div>
    <p role="status" className="mt-2 text-xs text-app-muted">{deadline !== null ? 'Cronômetro em andamento.' : 'Selecione o tempo de descanso. O cronômetro é encerrado ao fechar o treino.'}</p>
  </section>
}
