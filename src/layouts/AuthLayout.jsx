import { Outlet } from 'react-router-dom'
import { RouteTitle } from '@/components/layout/RouteTitle'
import { Logo, NavigationProgress } from '@/components/layout'

/** Gradient auth shell: university logo on top, auth card centred. */
export function AuthLayout() {
  return (
    // The landing is always dark (as in the template), regardless of the app theme.
    <div data-theme="dark" className="relative min-h-dvh overflow-clip bg-hero text-white">
      <RouteTitle />
      <NavigationProgress />
      {/* Soft glows */}
      <div className="pointer-events-none absolute -top-40 -left-40 size-[32rem] rounded-full bg-primary/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-32 -bottom-48 size-[36rem] rounded-full bg-violet/30 blur-3xl" aria-hidden />

      <div className="relative mx-auto flex min-h-dvh max-w-content flex-col px-5 py-6 sm:px-10">
        <Logo className="[&_span]:text-white [&_svg]:text-white" />

        <main className="flex flex-1 items-center justify-center py-10">
          <section className="w-full max-w-md animate-fade-up">
            <Outlet />
          </section>
        </main>
      </div>
    </div>
  )
}
