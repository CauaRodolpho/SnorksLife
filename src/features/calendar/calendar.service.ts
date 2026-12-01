import { http } from '@/services/http'
import type { CalendarEventInput, CalendarItem, CalendarSummary } from './calendar.types'

export function listCalendarItems(from: string, to: string) {
  const params = new URLSearchParams({ from, to })
  return http<CalendarItem[]>(`/calendar?${params.toString()}`)
}

export function getCalendarSummary() {
  return http<CalendarSummary>('/calendar/summary')
}

export function createCalendarEvent(input: CalendarEventInput) {
  return http('/calendar/events', { method: 'POST', body: JSON.stringify(input) })
}

export function updateCalendarEvent(id: string, input: CalendarEventInput) {
  return http(`/calendar/events/${id}`, { method: 'PUT', body: JSON.stringify(input) })
}

export function deleteCalendarEvent(id: string) {
  return http<void>(`/calendar/events/${id}`, { method: 'DELETE' })
}
