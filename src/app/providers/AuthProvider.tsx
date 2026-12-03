import { useEffect, type ReactNode } from 'react'
import { getSettings } from '@/features/account/account.service'
import { useAuthStore } from '@/store/auth.store'
import { useThemeStore } from '@/store/theme.store'

export function AuthProvider({ children }: { children: ReactNode }) {
  const bootstrap = useAuthStore((state) => state.bootstrap)
  const status = useAuthStore((state) => state.status)
  const setUser = useAuthStore((state) => state.setUser)
  const setTheme = useThemeStore((state) => state.setTheme)

  useEffect(() => { void bootstrap() }, [bootstrap])
  useEffect(() => {
    const expired = () => setUser(null)
    window.addEventListener('lifetracker:session-expired', expired)
    return () => window.removeEventListener('lifetracker:session-expired', expired)
  }, [setUser])
  useEffect(() => {
    if (status !== 'authenticated') return
    void getSettings().then(({ settings }) => setTheme(settings.theme)).catch(() => undefined)
  }, [status, setTheme])

  return children
}
