import { NavLink } from 'react-router'
import { Activity, ChevronRight } from 'lucide-react'
import { navigation, secondaryNavigation } from '@/constants/navigation'
import { useAuthStore } from '@/store/auth.store'

function initials(name?: string) {
  if (!name) return 'LT'
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')
}

export function Sidebar() {
  const user = useAuthStore((state) => state.user)

  return (
    <aside className="soft-sidebar fixed bottom-3 left-3 top-3 z-30 hidden w-[232px] overflow-y-auto bg-surface lg:flex lg:flex-col">
      <div className="flex min-h-20 shrink-0 items-center gap-3 px-4">
        <div className="grid size-10 place-items-center rounded-2xl bg-app-primary text-white shadow-lg shadow-black/10"><Activity size={21} /></div>
        <div><p className="text-base font-bold tracking-tight text-app-text">SnorksLife</p><p className="text-xs text-app-muted">Seu painel pessoal</p></div>
      </div>

      <nav className="flex-1 space-y-1 px-2.5 py-2">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} className={({ isActive }) => `group flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-app-primary-soft text-app-primary' : 'text-app-muted hover:bg-surface-muted hover:text-app-text'}`}>
            <Icon size={19} /><span className="flex-1">{label}</span><ChevronRight size={15} className="opacity-0 transition group-hover:opacity-50" />
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 space-y-1 border-t border-app-border p-3">
        {secondaryNavigation.map(({ label, path, icon: Icon }) => (
          <NavLink key={path} to={path} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-app-muted transition hover:bg-surface-muted hover:text-app-text"><Icon size={19} />{label}</NavLink>
        ))}
        <NavLink to="/profile" className="mt-2 flex items-center gap-3 rounded-xl p-2 transition hover:bg-surface-muted">
          <div className="grid size-9 place-items-center rounded-xl bg-app-primary-soft text-xs font-bold text-app-primary">{initials(user?.name)}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-app-text">{user?.name ?? 'Seu perfil'}</p><p className="truncate text-xs text-app-muted">{user?.email ?? 'Configurar conta'}</p></div>
        </NavLink>
      </div>
    </aside>
  )
}
