import type { CSSProperties } from 'react'
import { CheckCircle2, CalendarDays, ListChecks } from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface DailyOverviewProps {
  completed: number
  total: number
  tasks: number
  events: number
  title?: string
  progressLabel?: string
}

export function DailyOverview({ completed, total, tasks, events, title = 'Seu dia em movimento', progressLabel = 'Hábitos' }: DailyOverviewProps) {
  const percentage = total > 0 ? Math.round(Math.min(1, Math.max(0, completed / total)) * 100) : 0
  return (
    <Card className="soft-overview p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-bold tracking-tight">{title}</h2><p className="mt-1 text-sm text-app-muted">{total === 0 ? 'Comece no seu ritmo' : `${completed} de ${total} concluídos hoje`}</p></div>
        <CheckCircle2 aria-hidden="true" className="shrink-0 text-app-success" size={23} />
      </div>
      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
        <div className="soft-ring" role="progressbar" aria-label={progressLabel + ' concluídos'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} style={{ '--ring-value': `${percentage}%` } as CSSProperties}>
          <div className="text-center"><span className="block text-3xl font-bold tabular-nums tracking-tight">{percentage}%</span><span className="text-xs font-medium text-app-muted">{progressLabel}</span></div>
        </div>
        <div className="grid w-full flex-1 grid-cols-2 gap-3">
          <div className="rounded-2xl bg-surface/75 p-4"><ListChecks size={19} className="text-app-primary" /><strong className="mt-3 block text-2xl font-bold tabular-nums">{tasks}</strong><span className="text-xs text-app-muted">Tarefas hoje</span></div>
          <div className="rounded-2xl bg-surface/75 p-4"><CalendarDays size={19} className="text-app-primary" /><strong className="mt-3 block text-2xl font-bold tabular-nums">{events}</strong><span className="text-xs text-app-muted">Eventos hoje</span></div>
        </div>
      </div>
    </Card>
  )
}
