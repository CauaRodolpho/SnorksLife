import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { LoadingState } from '@/components/feedback/LoadingState'
import { useAuthStore } from '@/store/auth.store'

export function ProtectedRoute() {
  const location = useLocation()
  const { status, bootstrap } = useAuthStore()

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  if (status === 'idle' || status === 'loading') {
    return <div className="grid min-h-screen place-items-center bg-app-bg"><LoadingState /></div>
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
