import { useEffect, useEffectEvent } from 'react'
import { useSearchParams } from 'react-router'

// Consume the request once, including when the destination is already open.
export function useQuickCreate(open: () => void) {
  const [params, setParams] = useSearchParams()
  const create = useEffectEvent(open)
  useEffect(() => {
    if (params.get('novo') !== '1') return
    create()
    const rest = new URLSearchParams(params)
    rest.delete('novo')
    setParams(rest, { replace: true })
  }, [params, setParams])
}
