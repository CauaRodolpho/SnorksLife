import {
  ClipboardList,
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  Dumbbell,
  Goal,
  LayoutDashboard,
  ListChecks,
  Salad,
  Settings,
  BarChart3,
  Bell,
  Sparkles,
  CalendarClock,
  Lightbulb,
  Link2,
  CircleHelp,
} from 'lucide-react'

export const navigation = [
  { label: 'Fichas e evolução', path: '/fitness-plans', icon: ClipboardList },
  { label: 'Visão geral', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Finanças', path: '/finance', icon: CircleDollarSign },
  { label: 'Treinos', path: '/workouts', icon: Dumbbell },
  { label: 'Alimentação e água', path: '/nutrition', icon: Salad },
  { label: 'Hábitos', path: '/habits', icon: ChartNoAxesCombined },
  { label: 'Tarefas', path: '/tasks', icon: ListChecks },
  { label: 'Metas', path: '/goals', icon: Goal },
  { label: 'Calendário', path: '/calendar', icon: CalendarDays },
  { label: 'Relatórios', path: '/analytics', icon: BarChart3 },
  { label: 'Assistente', path: '/assistant', icon: Sparkles },
  { label: 'Automações', path: '/automations', icon: CalendarClock },
  { label: 'Sugestões', path: '/insights', icon: Lightbulb },
  { label: 'Vínculos', path: '/integrations', icon: Link2 },
] as const

export const secondaryNavigation = [
  { label: 'Conhecer o app', path: '/guide', icon: CircleHelp },
  { label: 'Notificações', path: '/notifications', icon: Bell },
  { label: 'Configurações', path: '/settings', icon: Settings },
] as const
