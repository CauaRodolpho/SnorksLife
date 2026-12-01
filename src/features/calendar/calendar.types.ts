export type CalendarSource = 'event' | 'task' | 'workout' | 'goal'

export interface CalendarItem {
  id: string
  sourceId: string
  source: CalendarSource
  title: string
  description: string | null
  startsAt: string
  endsAt: string | null
  status?: string
  editable: boolean
}

export interface CalendarSummary {
  today: number
  eventsToday: number
  tasksToday: number
  workoutsToday: number
  goalsToday: number
  upcomingEvents: number
}

export interface CalendarEventInput {
  title: string
  description: string
  startsAt: string
  endsAt: string | null
}
