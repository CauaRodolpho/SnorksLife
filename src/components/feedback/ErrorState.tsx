import { AlertTriangle } from 'lucide-react'

interface ErrorStateProps {
  title?: string
  description?: string
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'Não foi possível carregar esta área',
  description,
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
      <div className="grid size-11 place-items-center rounded-2xl bg-red-500/10 text-red-500"><AlertTriangle size={21} /></div>
      <div>
        <p className="font-semibold text-app-text">{title}</p>
        <p className="mt-1 max-w-md text-sm text-app-muted">{description ?? message ?? 'Tente novamente em alguns instantes.'}</p>
      </div>
      {onRetry && <button onClick={onRetry} className="mt-1 rounded-xl border border-app-border bg-surface px-4 py-2 text-sm font-semibold text-app-text transition hover:bg-surface-muted">Tentar novamente</button>}
    </div>
  )
}
