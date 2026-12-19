import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import {
  ClipboardList, BookOpen, Wallet, Clock3, CalendarDays, CircleDollarSign, Dumbbell, Goal, LayoutDashboard, Lightbulb,
  Link2, ListChecks, Menu, Repeat2, Salad, Sparkles, X, BarChart3, CalendarClock,
  Settings, UserRound, Bell
} from 'lucide-react'

const primaryItems = [
  { label: 'Início', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Tarefas', path: '/tasks', icon: ListChecks },
  { label: 'Agenda', path: '/calendar', icon: CalendarDays },
  { label: 'Finanças', path: '/finance', icon: CircleDollarSign },
  { label: 'Assistente', path: '/assistant', icon: Sparkles },
]

const moreItems = [
  { label: 'Treinos', path: '/workouts', icon: Dumbbell },
  { label: 'Fichas e evolução', path: '/fitness-plans', icon: ClipboardList },
  { label: 'Biblioteca', path: '/library', icon: BookOpen },
  { label: 'Planejamento financeiro', path: '/finance-planning', icon: Wallet },
  { label: 'Produtividade', path: '/productivity', icon: Clock3 },
  { label: 'Conhecer o app', path: '/guide', icon: Sparkles },
  { label: 'Hábitos', path: '/habits', icon: Repeat2 },
  { label: 'Alimentação e água', path: '/nutrition', icon: Salad },
  { label: 'Metas', path: '/goals', icon: Goal },
  { label: 'Relatórios', path: '/analytics', icon: BarChart3 },
  { label: 'Sugestões', path: '/insights', icon: Lightbulb },
  { label: 'Automações', path: '/automations', icon: CalendarClock },
  { label: 'Vínculos', path: '/integrations', icon: Link2 },
  { label: 'Notificações', path: '/notifications', icon: Bell },
  { label: 'Perfil', path: '/profile', icon: UserRound },
  { label: 'Configurações', path: '/settings', icon: Settings },
]

export function MobileNavigation() {
  const [open,setOpen]=useState(false)
  const location=useLocation()
  useEffect(()=>setOpen(false),[location.pathname])

  return <>
    {open&&<div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm lg:hidden" onClick={()=>setOpen(false)}>
      <section onClick={e=>e.stopPropagation()} className="absolute inset-x-0 bottom-0 max-h-[78dvh] overflow-y-auto rounded-t-3xl border-t border-app-border bg-surface px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 shadow-2xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-app-border"/>
        <div className="mb-3 flex items-center justify-between px-1"><div><p className="text-sm font-bold text-app-text">Todos os módulos</p><p className="text-xs text-app-muted">Acesso rápido ao SnorksLife</p></div><button onClick={()=>setOpen(false)} className="grid size-11 place-items-center rounded-xl text-app-muted hover:bg-surface-muted" aria-label="Fechar menu"><X size={20}/></button></div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{moreItems.map(({label,path,icon:Icon})=><NavLink key={path} to={path} className={({isActive})=>`flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-center text-xs font-semibold transition ${isActive?'border-app-primary bg-app-primary-soft text-app-primary':'border-app-border bg-app-bg text-app-muted'}`}><Icon size={21}/><span>{label}</span></NavLink>)}</div>
      </section>
    </div>}

    <nav className="soft-mobile-nav mobile-safe-bottom fixed inset-x-2 bottom-0 z-40 grid grid-cols-6 border-t border-app-border bg-surface/95 px-1 pt-1.5 backdrop-blur-xl lg:hidden">
      {primaryItems.map(({ label, path, icon: Icon }) => (
        <NavLink key={path} to={path} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition ${isActive ? 'bg-app-primary-soft text-app-primary' : 'text-app-muted active:bg-surface-muted'}`}>
          <Icon size={19} />
          <span className="max-w-full truncate px-1">{label}</span>
        </NavLink>
      ))}
      <button onClick={()=>setOpen(true)} className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-semibold transition ${moreItems.some(x=>location.pathname.startsWith(x.path))?'bg-app-primary-soft text-app-primary':'text-app-muted active:bg-surface-muted'}`} aria-label="Abrir mais módulos"><Menu size={19}/><span>Mais</span></button>
    </nav>
  </>
}
