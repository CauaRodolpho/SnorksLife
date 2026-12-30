import { PublicFooter } from '@/components/layout/PublicFooter'
import { Link, Outlet, useLocation } from 'react-router'
import { Header } from '@/components/layout/Header'
import { MobileNavigation } from '@/components/layout/MobileNavigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { CommandPalette } from '@/components/search/CommandPalette'
import { ConnectivityBanner } from '@/components/layout/ConnectivityBanner'
import { PageGuide } from '@/features/getting-started/PageGuide'

import { section } from '@/constants/navigation'

export function AppLayout() {
  const { pathname, hash } = useLocation()
  const { tabs, active } = section(pathname, hash)
  return (
    <div className="soft-shell min-h-screen bg-app-bg text-app-text">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-surface focus:p-4">Ir para o conteúdo</a>
      <Sidebar />
      <div className="lg:pl-56">
        <Header />
        <ConnectivityBanner />
        <main id="main-content" tabIndex={-1} className="soft-module-page soft-tone mx-auto w-full max-w-[1600px] px-3 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pb-10 lg:pt-8">
          {tabs.length > 0 && (
            <nav aria-label="Nesta área" className="mb-5 flex flex-wrap gap-x-5 border-b border-app-border text-sm">
              {tabs.map(([path, label]) => (
                <Link key={path} to={path} aria-current={active === path ? 'page' : undefined}
                  className="flex min-h-11 items-center border-b-2 border-transparent text-app-muted hover:text-app-text aria-[current=page]:border-app-primary aria-[current=page]:font-semibold aria-[current=page]:text-app-text">
                  {label}
                </Link>
              ))}
            </nav>
          )}
          <Outlet />
          <div className="mt-6"><PageGuide /></div>
          <PublicFooter/>
        </main>
      </div>
      <MobileNavigation />
      <CommandPalette />
    </div>
  )
}
