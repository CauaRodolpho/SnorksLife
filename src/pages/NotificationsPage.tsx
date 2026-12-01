import { useEffect, useMemo, useState } from 'react'
import { Bell, CalendarDays, CheckCheck, CircleAlert, Dumbbell, Flag, ListChecks, Salad, Sparkles, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { LoadingState } from '@/components/feedback/LoadingState'
import { announceNotificationChange, deleteNotification, listNotifications, markAllNotificationsRead, markNotificationRead } from '@/features/notifications/notification.service'
import type { NotificationItem } from '@/features/notifications/notification.types'

const icons = { task: ListChecks, calendar: CalendarDays, habit: Flag, goal: Flag, nutrition: Salad, workout: Dumbbell, summary: Sparkles } as const

function relativeTime(value: string) {
  const minutes = Math.round((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'agora'
  if (minutes < 60) return `há ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `há ${hours} h`
  const days = Math.round(hours / 24)
  return `há ${days} dia${days === 1 ? '' : 's'}`
}

export function NotificationsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'unread'>('all')

  async function load() {
    setError('')
    try {
      const data = await listNotifications()
      setItems(data.notifications)
      announceNotificationChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível carregar as notificações.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])
  const unread = items.filter((item) => !item.readAt).length
  const visible = useMemo(() => filter === 'unread' ? items.filter((item) => !item.readAt) : items, [filter, items])

  async function open(item: NotificationItem) {
    if (!item.readAt) {
      await markNotificationRead(item.id)
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, readAt: new Date().toISOString() } : entry))
      announceNotificationChange()
    }
    if (item.actionPath) navigate(item.actionPath)
  }

  async function readAll() {
    await markAllNotificationsRead()
    const readAt = new Date().toISOString()
    setItems((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? readAt })))
    announceNotificationChange()
  }

  async function remove(id: string) {
    await deleteNotification(id)
    setItems((current) => current.filter((item) => item.id !== id))
    announceNotificationChange()
  }

  if (loading) return <LoadingState />
  if (error) return <ErrorState title="Não foi possível carregar as notificações" description={error} onRetry={() => { setLoading(true); void load() }} />

  return <div className="mx-auto grid max-w-5xl gap-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-app-primary">Central de alertas</p><h1 className="mt-1 text-2xl font-bold text-app-text sm:text-3xl">Notificações</h1><p className="mt-2 text-sm text-app-muted">Alertas gerados a partir dos seus dados e preferências reais.</p></div>
      <Button variant="secondary" onClick={readAll} disabled={unread === 0}><CheckCheck size={16}/>Marcar todas como lidas</Button>
    </div>

    <div className="flex gap-2">
      <button onClick={() => setFilter('all')} className={`rounded-xl px-4 py-2 text-sm font-medium transition ${filter === 'all' ? 'bg-app-primary text-white' : 'border border-app-border bg-surface text-app-muted hover:text-app-text'}`}>Todas ({items.length})</button>
      <button onClick={() => setFilter('unread')} className={`rounded-xl px-4 py-2 text-sm font-medium transition ${filter === 'unread' ? 'bg-app-primary text-white' : 'border border-app-border bg-surface text-app-muted hover:text-app-text'}`}>Não lidas ({unread})</button>
    </div>

    {visible.length === 0 ? <EmptyState icon={Bell} title={filter === 'unread' ? 'Nenhuma notificação não lida' : 'Nenhuma notificação por enquanto'} description="O LifeTracker cria alertas somente quando existe algo real que precisa da sua atenção." /> : <Card className="overflow-hidden p-0">
      <div className="divide-y divide-app-border">
        {visible.map((item) => {
          const Icon = icons[item.type as keyof typeof icons] ?? Bell
          return <div key={item.id} className={`group flex gap-3 p-4 transition hover:bg-surface-muted/50 sm:p-5 ${item.readAt ? '' : 'bg-app-primary-soft/30'}`}>
            <button onClick={() => void open(item)} className="flex min-w-0 flex-1 gap-3 text-left">
              <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.level === 'warning' ? 'bg-app-danger/10 text-app-danger' : item.level === 'success' ? 'bg-app-success/10 text-app-success' : 'bg-app-primary-soft text-app-primary'}`}>
                {item.level === 'warning' ? <CircleAlert size={18}/> : <Icon size={18}/>} 
              </div>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-app-text">{item.title}</p>{!item.readAt && <span className="size-2 rounded-full bg-app-primary"/>}</div><p className="mt-1 text-sm leading-6 text-app-muted">{item.message}</p><p className="mt-2 text-xs text-app-muted">{relativeTime(item.createdAt)}</p></div>
            </button>
            <button onClick={() => void remove(item.id)} className="grid size-9 shrink-0 place-items-center rounded-xl text-app-muted opacity-100 transition hover:bg-app-danger/10 hover:text-app-danger sm:opacity-0 sm:group-hover:opacity-100" aria-label="Excluir notificação"><Trash2 size={16}/></button>
          </div>
        })}
      </div>
    </Card>}
  </div>
}
