import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { LogOut, Menu, Moon, Plus, UserRound, X } from 'lucide-react'
import { navigation, secondaryNavigation, section } from '@/constants/navigation'
import { logout } from '@/features/auth/auth.service'
import { useAuthStore } from '@/store/auth.store'
import { useThemeStore } from '@/store/theme.store'
import { ModalDialog } from '@/components/ui/ModalDialog'

const primary = navigation.filter(item => ['/dashboard', '/calendar', '/finance'].includes(item.path))
const more = [
  ...navigation.filter(item => !primary.includes(item)),
  ...secondaryNavigation,
  { label: 'Perfil', path: '/profile', icon: UserRound },
]
const actions = [
  { label: 'Tarefa', path: '/tasks' },
  { label: 'Gasto ou receita', path: '/finance' },
  { label: 'Hábito', path: '/habits' },
  { label: 'Treino', path: '/workouts' },
  { label: 'Refeição', path: '/nutrition' },
]
const itemStyle = 'flex min-h-12 items-center gap-3 rounded-xl px-3 text-left text-sm hover:bg-surface-muted'

export function MobileNavigation() {
  const [panel, setPanel] = useState<'Mais' | 'Adicionar' | null>(null)
  const { parent } = section(useLocation().pathname)
  const navigate = useNavigate()
  const toggle = useThemeStore(state => state.toggleTheme)
  const setUser = useAuthStore(state => state.setUser)
  const close = () => setPanel(null)

  async function signOut() {
    close()
    try { await logout() } finally { setUser(null); navigate('/login', { replace: true }) }
  }

  return <>
    {panel && <ModalDialog label={panel} onClose={close} onClick={close}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45">
      <div onClick={event => event.stopPropagation()} className="mobile-safe-bottom w-full max-w-lg rounded-t-2xl bg-surface p-4 text-app-text">
        <div className="flex items-center justify-between border-b border-app-border pb-2">
          <h2 className="text-lg font-semibold">{panel}</h2>
          <button onClick={close} className="grid size-11 place-items-center" aria-label="Fechar"><X size={20}/></button>
        </div>
        {panel === 'Adicionar' ? <div className="grid py-2">
          {actions.map(({ label, path }) => (
            <Link key={path} to={path + '?novo=1'} onClick={close} className={itemStyle}>
              <Plus size={18} className="text-app-primary"/>{label}
            </Link>
          ))}
        </div> : <div className="grid py-2 sm:grid-cols-2">
          {more.map(({ label, path, icon: Icon }) => (
            <Link key={path} to={path} onClick={close} className={itemStyle}><Icon size={18}/>{label}</Link>
          ))}
          <button onClick={toggle} className={itemStyle}><Moon size={18}/>Alternar tema</button>
          <button onClick={signOut} className={itemStyle}><LogOut size={18}/>Sair da conta</button>
        </div>}
      </div>
    </ModalDialog>}
    <nav aria-label="Navegação principal" className="soft-mobile-nav mobile-safe-bottom fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-center border-t border-app-border bg-surface pt-1 lg:hidden">
      {primary.map(({ label, path, icon: Icon }) => (
        <Link key={path} to={path} aria-current={parent === path ? 'page' : undefined}>
          <Icon size={20}/>{label}
        </Link>
      ))}
      <button className="col-start-3 row-start-1" onClick={() => setPanel('Adicionar')} aria-label="Adicionar">
        <span className="grid size-11 place-items-center rounded-[10px] bg-app-primary text-white"><Plus/></span>
      </button>
      <button onClick={() => setPanel('Mais')} data-active={more.some(item => item.path === parent)}><Menu size={20}/>Mais</button>
    </nav>
  </>
}
