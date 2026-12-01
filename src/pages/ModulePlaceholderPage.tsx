import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'

interface ModulePlaceholderPageProps {
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
  action: string
}

export function ModulePlaceholderPage({ eyebrow, title, description, icon, action }: ModulePlaceholderPageProps) {
  return (
    <div>
      <p className="text-sm font-medium text-app-primary">{eyebrow}</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-app-muted">{description}</p>
      <Card className="mt-7">
        <EmptyState icon={icon} title={`Nenhum registro em ${title.toLowerCase()}`} description="Este módulo está preparado para receber dados reais na próxima etapa de desenvolvimento." actionLabel={action} />
      </Card>
    </div>
  )
}
