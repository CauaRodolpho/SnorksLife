import { useEffect, useState } from 'react'
import { pwaRegistration } from './register-pwa'

export function PwaUpdateBanner() {
  const [available, setAvailable] = useState(false)
  useEffect(() => {
    const notify = () => setAvailable(Boolean(pwaRegistration?.waiting))
    notify()
    window.addEventListener('lifetracker:pwa-update', notify)
    return () => window.removeEventListener('lifetracker:pwa-update', notify)
  }, [])
  function update() {
    if (!pwaRegistration?.waiting) return
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    pwaRegistration.waiting.postMessage({ type: 'SKIP_WAITING' })
  }
  if (!available) return null
  return <div role="status" className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-lg flex-wrap items-center gap-3 rounded-2xl border border-app-border bg-surface p-4 shadow-xl lg:bottom-6">
    <p className="flex-1 text-sm text-app-text">Nova versão disponível. Salve o que estiver editando antes de atualizar.</p>
    <button onClick={update} className="min-h-11 rounded-xl bg-app-primary px-4 text-sm font-semibold text-white">Atualizar</button>
    <button onClick={() => setAvailable(false)} className="min-h-11 px-2 text-sm text-app-muted">Depois</button>
  </div>
}
