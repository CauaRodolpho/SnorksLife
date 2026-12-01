import { http } from '@/services/http'
import type { NotificationItem, NotificationListResponse, NotificationSummaryResponse } from './notification.types'

export const listNotifications = () => http<NotificationListResponse>('/notifications')
export const getNotificationSummary = () => http<NotificationSummaryResponse>('/notifications/summary')
export const syncNotifications = () => http<{ unread: number }>('/notifications/sync', { method: 'POST' })
export const markNotificationRead = (id: string) => http<NotificationItem>(`/notifications/${id}/read`, { method: 'PATCH' })
export const markAllNotificationsRead = () => http<void>('/notifications/read-all', { method: 'PATCH' })
export const deleteNotification = (id: string) => http<void>(`/notifications/${id}`, { method: 'DELETE' })

export function announceNotificationChange() {
  window.dispatchEvent(new CustomEvent('lifetracker:notifications-changed'))
}
