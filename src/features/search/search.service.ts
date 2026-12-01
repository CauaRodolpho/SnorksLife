import { http } from '@/services/http'
import type { SearchResponse } from './search.types'

export function globalSearch(query: string) {
  return http<SearchResponse>(`/search?q=${encodeURIComponent(query)}`)
}
