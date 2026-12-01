import {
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
} from 'lucide-react'

export const navigation = [
  { label: 'Visão geral', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Financeiro', path: '/finance', icon: CircleDollarSign },
  { label: 'Treinos', path: '/workouts', icon: Dumbbell },
  { label: 'Nutrição', path: '/nutrition', icon: Salad },
  { label: 'Hábitos', path: '/habits', icon: ChartNoAxesCombined },
  { label: 'Tarefas', path: '/tasks', icon: ListChecks },
  { label: 'Metas', path: '/goals', icon: Goal },
  { label: 'Calendário', path: '/calendar', icon: CalendarDays },
  { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  { label: 'Assistente', path: '/assistant', icon: Sparkles },
  { label: 'Automações', path: '/automations', icon: CalendarClock },
  { label: 'Insights', path: '/insights', icon: Lightbulb },
  { label: 'Conexões', path: '/integrations', icon: Link2 },
] as const

export const secondaryNavigation = [
  { label: 'Notificações', path: '/notifications', icon: Bell },
  { label: 'Configurações', path: '/settings', icon: Settings },
] as const
