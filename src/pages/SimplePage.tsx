export function SimplePage({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <p className="text-sm font-medium text-app-primary">LIFETRACKER</p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-app-muted">{description}</p>
    </div>
  )
}
