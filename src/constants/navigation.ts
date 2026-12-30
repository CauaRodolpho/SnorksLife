import { BookOpen, CalendarDays, Wallet, Dumbbell, Sun, ListChecks, Salad, Settings, BarChart3, Sparkles, Repeat2 } from 'lucide-react'

export const navigation = [
  { label: 'Hoje', path: '/dashboard', icon: Sun },
  { label: 'Agenda', path: '/calendar', icon: CalendarDays },
  { label: 'Tarefas', path: '/tasks', icon: ListChecks },
  { label: 'Hábitos e metas', path: '/habits', icon: Repeat2 },
  { label: 'Finanças', path: '/finance', icon: Wallet },
  { label: 'Treinos', path: '/workouts', icon: Dumbbell },
  { label: 'Alimentação', path: '/nutrition', icon: Salad },
  { label: 'Biblioteca', path: '/library', icon: BookOpen },
] as const

export const secondaryNavigation = [
  { label: 'Relatórios', path: '/analytics', icon: BarChart3 },
  { label: 'Assistente', path: '/assistant', icon: Sparkles },
  { label: 'Ajustes', path: '/settings', icon: Settings },
] as const

const groups = [
  { '/tasks': 'Tarefas', '/productivity': 'Produtividade' },
  { '/habits': 'Hábitos', '/goals': 'Metas', '/rewards': 'Recompensas' },
  { '/finance': 'Movimentações', '/finance-planning': 'Planejamento', '/finance-planning#reservas': 'Metas de economia' },
  { '/workouts': 'Treinos', '/fitness-plans': 'Fichas e evolução' },
  { '/analytics': 'Relatórios', '/insights': 'Sugestões' },
  { '/settings': 'Ajustes', '/automations': 'Automações', '/integrations': 'Vínculos', '/notifications': 'Notificações', '/guide': 'Guia' },
]

export function section(path: string, hash = '') {
  const group = groups.find(item => Object.hasOwn(item, path))
  return {
    parent: group ? Object.keys(group)[0] : path,
    tabs: Object.entries(group ?? {}),
    active: group && Object.hasOwn(group, path + hash) ? path + hash : path,
  }
}
