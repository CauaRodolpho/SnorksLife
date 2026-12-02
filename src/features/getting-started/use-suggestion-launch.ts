import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import type { Suggestion } from './suggestions'

export function useSuggestionLaunch<T>(suggestions: Suggestion<T>[], setOpen: (open: boolean) => void, clearEditing: (value: null) => void) {
  const [params, setParams] = useSearchParams()
  const suggestion = suggestions.find(item => item.id === params.get('suggestion'))
  useEffect(() => {
    if (suggestion) { clearEditing(null); setOpen(true) }
  }, [suggestion, clearEditing, setOpen])
  const clearSuggestion = () => {
    if (!params.has('suggestion')) return
    const next = new URLSearchParams(params)
    next.delete('suggestion')
    setParams(next, { replace: true })
  }
  return { initialDraft: suggestion?.values, clearSuggestion }
}
