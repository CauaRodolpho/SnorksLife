import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'

interface SummaryCardProps {
  label: string
  value: string
  helper: string
  icon: LucideIcon
  tone?: 'finance' | 'fitness' | 'nutrition' | 'library' | 'planning' | 'neutral'
  href?: string
}

export function SummaryCard({ label, value, helper, icon: Icon, tone = 'neutral', href }: SummaryCardProps) {
  const body = <>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><p className="text-sm font-medium text-app-muted">{label}</p><p className="mt-2 break-words text-2xl font-bold tabular-nums tracking-tight text-app-text">{value}</p></div>
      <div className="soft-module-icon grid size-11 shrink-0 place-items-center rounded-2xl"><Icon size={21} aria-hidden="true" /></div>
    </div>
    <div className="mt-4 flex items-center justify-between gap-2 text-xs text-app-muted"><span>{helper}</span>{href && <ArrowUpRight size={15} className="shrink-0" aria-hidden="true" />}</div>
  </>
  const className = 'soft-card soft-tone soft-metric block min-w-0 rounded-2xl border border-app-border bg-surface p-5'
  return href ? <Link to={href} data-tone={tone} className={className + ' soft-shortcut'}>{body}</Link> : <section data-tone={tone} className={className}>{body}</section>
}
