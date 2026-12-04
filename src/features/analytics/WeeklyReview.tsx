import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import type { AnalyticsOverview } from './analytics.types'

export function WeeklyReview({ data }: { data: AnalyticsOverview }) {
  const weeks = data.weekly
  const [selected, setSelected] = useState(weeks.at(-1)?.from ?? '')
  const week = weeks.find(item => item.from === selected) ?? weeks.at(-1)
  if (!week) return null
  const from = new Date(`${week.from}T12:00:00`)
  const until = new Date(from); until.setDate(until.getDate() + 6)
  const generated = new Date(data.generatedAt)
  const end = until < generated ? until : generated
  const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(week.net)
  const text = `SnorksLife — revisão semanal\nPeríodo: ${from.toLocaleDateString('pt-BR')} a ${end.toLocaleDateString('pt-BR')}\nResultado financeiro registrado: ${money}\nTreinos registrados: ${week.workouts}\nConclusões de hábitos: ${week.habitCompletions}\nTarefas concluídas: ${week.tasksCompleted}\n\nSomente registros cadastrados. Semana em andamento pode estar incompleta. Estes números não são uma nota sobre sua vida.\nGerado em ${generated.toLocaleString('pt-BR')}.`
  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = `snorkslife-semana-${week!.from.slice(0, 10)}.txt`; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url)
  }
  return <Card className="mb-6 p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-bold">Minha revisão semanal</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-app-muted">Escolha uma semana para entender o que registrou. O período atual pode estar incompleto.</p></div><label className="grid gap-1 text-sm font-medium">Semana<select className="min-h-11 rounded-xl border border-app-border bg-surface px-3" value={week.from} onChange={e => setSelected(e.target.value)}>{weeks.map(item => <option key={item.from} value={item.from}>A partir de {new Date(`${item.from}T12:00:00`).toLocaleDateString('pt-BR')}</option>)}</select></label></div>
    <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[['Resultado financeiro', money], ['Treinos registrados', week.workouts], ['Conclusões de hábitos', week.habitCompletions], ['Tarefas concluídas', week.tasksCompleted]].map(([label, value]) => <div key={label} className="rounded-xl border border-app-border p-3"><dt className="text-xs text-app-muted">{label}</dt><dd className="mt-2 text-xl font-bold">{value}</dd></div>)}</dl>
    <div className="mt-4 flex flex-wrap gap-3"><button onClick={download} className="min-h-11 rounded-xl bg-app-primary px-4 text-sm font-semibold text-white">Baixar resumo da semana</button><a href="/guide" className="inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Planejar meu próximo passo →</a></div><p className="mt-3 text-xs leading-5 text-app-muted">O arquivo pode conter valores financeiros. Revise antes de compartilhar. Nenhum dado é enviado a outro serviço ao baixar.</p>
  </Card>
}
