export interface NotificationItem {
  id: string
  type: 'task' | 'calendar' | 'habit' | 'goal' | 'nutrition' | 'workout' | 'summary' | string
  level: 'info' | 'warning' | 'success' | string
  title: string
  message: string
  actionPath?: string | null
  sourceType?: string | null
  sourceId?: string | null
  readAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface NotificationListResponse {
  notifications: NotificationItem[]
  unread: number
}

export interface NotificationSummaryResponse {
  unread: number
  recent: NotificationItem[]
}
