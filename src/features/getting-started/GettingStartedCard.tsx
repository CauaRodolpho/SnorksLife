import { useState } from 'react'
import { Link } from 'react-router'
import { useAuthStore } from '@/store/auth.store'

export function GettingStartedCard() {
  const userId = useAuthStore(state => state.user?.id)
  const key = `lifetracker:guide-dismissed:${userId}`
  const [hiddenFor, setHiddenFor] = useState(() => { try { return localStorage.getItem(key) === '1' ? key : '' } catch { return '' } })
  if (hiddenFor === key) return null
  return <section aria-label="Comece por aqui" className="mb-6 rounded-2xl border border-app-primary/30 bg-app-primary-soft p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-bold">Comece por aqui</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-app-muted">Você não precisa usar tudo de uma vez. Escolha uma área, adapte uma sugestão e salve seu primeiro registro.</p></div>
      <button onClick={() => { try { localStorage.setItem(key, '1') } catch { /* A opção continua funcionando nesta sessão. */ } setHiddenFor(key) }} className="min-h-11 px-2 text-sm text-app-muted">Dispensar orientação</button></div>
    <div className="mt-4 flex flex-wrap gap-3">
      <Link to="/guide" className="inline-flex min-h-11 items-center rounded-xl bg-app-primary px-4 text-sm font-semibold text-white">Quero uma apresentação</Link>
      <Link to="/habits?suggestion=water" className="inline-flex min-h-11 items-center rounded-xl border border-app-border bg-surface px-4 text-sm font-semibold">Experimentar um hábito</Link>
      <Link to="/tasks?suggestion=plan-week" className="inline-flex min-h-11 items-center rounded-xl border border-app-border bg-surface px-4 text-sm font-semibold">Organizar minha semana</Link>
    </div>
    <p className="mt-3 text-xs leading-5 text-app-muted">As sugestões são rascunhos editáveis. Você também pode criar do zero. Reabra a apresentação em Configurações → Conhecer o app.</p>
  </section>
}
