import { PublicFooter } from '@/components/layout/PublicFooter'
import { Outlet } from 'react-router'
import { Header } from '@/components/layout/Header'
import { MobileNavigation } from '@/components/layout/MobileNavigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { CommandPalette } from '@/components/search/CommandPalette'
import { ConnectivityBanner } from '@/components/layout/ConnectivityBanner'
import { PageGuide } from '@/features/getting-started/PageGuide'

export function AppLayout() {
  return (
    <div className="soft-shell min-h-screen bg-app-bg text-app-text">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-surface focus:p-4">Ir para o conteúdo</a>
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <ConnectivityBanner />
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1600px] px-3 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-8">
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
