import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'

interface SummaryCardProps {
  label: string
  value: string
  helper: string
  icon: LucideIcon
}

export function SummaryCard({ label, value, helper, icon: Icon }: SummaryCardProps) {
  return (
    <Card className="p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-app-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-app-text">{value}</p>
        </div>
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-app-primary-soft text-app-primary">
          <Icon size={19} />
        </div>
      </div>
      <div className="mt-5 flex items-center gap-1.5 text-xs text-app-muted">
        <ArrowUpRight size={14} />
        {helper}
      </div>
    </Card>
  )
}
