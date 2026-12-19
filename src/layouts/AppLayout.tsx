import { PublicFooter } from '@/components/layout/PublicFooter'
import { Outlet, useLocation } from 'react-router'
import { Header } from '@/components/layout/Header'
import { MobileNavigation } from '@/components/layout/MobileNavigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { CommandPalette } from '@/components/search/CommandPalette'
import { ConnectivityBanner } from '@/components/layout/ConnectivityBanner'
import { PageGuide } from '@/features/getting-started/PageGuide'

const moduleTones: Record<string, string> = {
  finance: 'finance', 'finance-planning': 'finance',
  workouts: 'fitness', 'fitness-plans': 'fitness',
  nutrition: 'nutrition', library: 'library',
  tasks: 'planning', calendar: 'planning', productivity: 'planning',
}

export function AppLayout() {
  const { pathname } = useLocation()
  const tone = moduleTones[pathname.split('/')[1] ?? ''] ?? 'neutral'
  return (
    <div className="soft-shell min-h-screen bg-app-bg text-app-text">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-surface focus:p-4">Ir para o conteúdo</a>
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <ConnectivityBanner />
        <main id="main-content" tabIndex={-1} data-tone={tone} className="soft-module-page soft-tone mx-auto w-full max-w-[1600px] px-3 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-8">
          <PageGuide />
          <Outlet />
          <PublicFooter/>
        </main>
      </div>
      <MobileNavigation />
      <CommandPalette />
    </div>
  )
}
