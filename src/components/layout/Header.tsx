import { useEffect, useState } from 'react'
import { Bell, Download, LogOut, Moon, Search, Sun } from 'lucide-react'
import { useNavigate, Link } from 'react-router'
import { logout } from '@/features/auth/auth.service'
import { getNotificationSummary } from '@/features/notifications/notification.service'
import { useAuthStore } from '@/store/auth.store'
import { useThemeStore } from '@/store/theme.store'
import { useInstallPrompt } from '@/features/pwa/use-install-prompt'

export function Header() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useThemeStore()
  const { user, setUser } = useAuthStore()
  const [unread, setUnread] = useState(0)
  const { canInstall, install } = useInstallPrompt()

  useEffect(() => {
    let active = true
    async function refresh() {
      try {
        const data = await getNotificationSummary()
        if (active) setUnread(data.unread)
      } catch { /* O header não bloqueia a aplicação se o centro de alertas falhar. */ }
    }
    void refresh()
    const timer = window.setInterval(() => void refresh(), 60_000)
    const listener = () => void refresh()
    window.addEventListener('lifetracker:notifications-changed', listener)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('lifetracker:notifications-changed', listener) }
  }, [])

  async function handleLogout() {
    try { await logout() } finally { setUser(null); navigate('/login', { replace: true }) }
  }

  return (
    <header className="soft-header mobile-safe-top sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-app-border bg-app-bg px-3  sm:px-6 lg:px-8">
      <Link to="/dashboard" className="min-w-0 lg:hidden"><p className="truncate text-sm font-bold tracking-tight text-app-text">SnorksLife</p><p className="hidden truncate text-xs text-app-muted sm:block">{user?.name ?? 'Seu espaço pessoal'}</p></Link>
      <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2">
        {canInstall && <button onClick={() => void install()} className="flex size-10 items-center justify-center rounded-xl text-app-primary transition hover:bg-surface-muted sm:h-10 sm:w-auto sm:gap-2 sm:px-3" aria-label="Instalar SnorksLife"><Download size={18} /><span className="hidden sm:inline">Instalar</span></button>}
        <button onClick={() => window.dispatchEvent(new Event('lifetracker:open-search'))} className="grid h-10 place-items-center rounded-xl px-3 text-app-muted transition hover:bg-surface-muted sm:min-w-[118px] sm:grid-cols-[auto_1fr] sm:gap-2" aria-label="Abrir busca global"><Search size={19} /><span className="hidden items-center justify-between gap-2 text-xs sm:flex"><span>Buscar</span><kbd className="rounded-md border border-app-border bg-surface-muted px-1.5 py-0.5 text-[10px]">Ctrl K</kbd></span></button>
        <button onClick={() => navigate('/notifications')} className="relative grid size-10 place-items-center rounded-xl text-app-muted transition hover:bg-surface-muted" aria-label={`${unread} notificações não lidas`}>
          <Bell size={19} />
          {unread > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-app-danger px-1 text-[9px] font-bold leading-4 text-white">{unread > 99 ? '99+' : unread}</span>}
        </button>
        <button onClick={toggleTheme} className="hidden lg:grid size-10 place-items-center rounded-xl text-app-muted transition hover:bg-surface-muted" aria-label="Alternar tema">{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
        <button onClick={handleLogout} className="hidden lg:grid size-10 place-items-center rounded-xl text-app-muted transition hover:bg-surface-muted hover:text-app-text" aria-label="Sair da conta"><LogOut size={18} /></button>
      </div>
    </header>
  )
}
