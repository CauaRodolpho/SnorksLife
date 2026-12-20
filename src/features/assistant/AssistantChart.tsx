import type { AssistantPresentation } from './assistant.service'

export function AssistantChart({chart}:{chart:NonNullable<AssistantPresentation['chart']>}){
  const max=Math.max(1,...chart.points.map(p=>Math.abs(p.value)))
  const format=(value:number)=>chart.unit==='BRL'?value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'}):value.toLocaleString('pt-BR')+(chart.unit==='min'?' min':'')
  return <figure className="mt-4 rounded-2xl border border-app-border bg-surface p-4">
    <figcaption className="mb-3 text-sm font-semibold">{chart.title}</figcaption>
    <div className="space-y-3">{chart.points.map((point,index)=><div key={index}>
      <div className="mb-1 flex flex-wrap justify-between gap-2 text-xs"><span className="text-app-muted">{point.label}</span><strong>{format(point.value)}</strong></div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-surface-muted"><div style={{width:`${Math.abs(point.value)/max*100}%`}} className={`h-full rounded-full ${point.value<0?'bg-app-danger':'bg-app-primary'}`}/></div>
    </div>)}</div>
    <p className="mt-3 text-[11px] text-app-muted">Valores calculados com os registros da sua conta.</p>
  </figure>
}
