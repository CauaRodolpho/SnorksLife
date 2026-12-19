import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`soft-card rounded-2xl border border-app-border bg-surface ${className}`}>{children}</section>
}
