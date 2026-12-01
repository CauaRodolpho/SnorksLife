export type SearchResultType = 'task' | 'goal' | 'workout' | 'event' | 'habit' | 'transaction' | 'meal'

export type SearchResult = {
  id: string
  type: SearchResultType
  title: string
  subtitle: string
  path: string
  date?: string | null
}

export type SearchResponse = {
  query: string
  results: SearchResult[]
}
