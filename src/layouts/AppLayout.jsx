import { Outlet, ScrollRestoration } from 'react-router-dom'
import { BottomNav, Header, NavigationProgress, Sidebar } from '@/components/layout'
import { RouteTitle } from '@/components/layout/RouteTitle'
import { PreviewDialog } from '@/components/features/preview/PreviewDialog'

/** Authenticated shell: header + sidebar + routed content (+ mobile bottom bar). */
export function AppLayout() {
  return (
    <div className="min-h-dvh">
      <ScrollRestoration getKey={(location) => location.pathname} />
      <RouteTitle />
      <NavigationProgress />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-control focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-fg"
      >
        Перейти до змісту
      </a>
      <Header />
      <div className="mx-auto flex max-w-content">
        <Sidebar />
        <main id="main" className="min-w-0 flex-1 px-4 pt-5 pb-[calc(var(--spacing-bottom-nav)+1.5rem)] sm:px-6 lg:py-4">
          {/* @container: pages size their grids to the content width, not the viewport */}
          <div className="@container animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
      <PreviewDialog />
    </div>
  )
}
