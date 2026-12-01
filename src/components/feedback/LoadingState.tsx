export function LoadingState({ label = 'Carregando' }: { label?: string }) {
  return (
    <div className="flex min-h-56 items-center justify-center" role="status" aria-label={label}>
      <div className="size-8 animate-spin rounded-full border-2 border-app-border border-t-app-primary" />
    </div>
  )
}
