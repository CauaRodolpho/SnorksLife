import { Link, useLocation } from 'react-router'
import { appGuide } from './app-guide'

export function PageGuide() {
  const { pathname } = useLocation()
  const guide = appGuide.find(item => item.path === pathname)
  if (!guide) return null
  return <details key={pathname} className="mb-5 rounded-xl border border-app-border bg-surface p-4">
    <summary className="min-h-6 cursor-pointer text-sm font-semibold text-app-primary">Como usar: {guide.name}</summary>
    <p className="mt-3 text-sm leading-6 text-app-text">{guide.description}</p>
    <p className="mt-2 text-sm leading-6 text-app-muted">{guide.example}</p>
    <Link to="/guide" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-app-primary">Conhecer o app e ver exemplos →</Link>
  </details>
}
