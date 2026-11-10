import { Outlet } from 'react-router-dom'
import { RouteTitle } from '@/components/layout/RouteTitle'
import { Logo, NavigationProgress } from '@/components/layout'

// Feature list from slide 1 of the presentation.
const FEATURES = [
  'Оголошення', 'Проєкти', 'Навчання', 'Події', 'Спорт',
  'Ринок', 'Компанія', 'Знайомства', 'Анонімний чат', 'База знань',
]

/** Gradient landing shell: welcome copy on the left, auth card on the right. */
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

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.15fr_minmax(0,28rem)] lg:gap-16">
          <section className="animate-fade-up">
            <h1 className="text-[2.25rem] leading-[1.1] font-extrabold tracking-tight sm:text-display">
              Ласкаво просимо до спільноти Львівської політехніки!
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Твій простір для навчання, можливостей, проєктів, спілкування та розвитку.
            </p>
            <ul className="mt-8 hidden max-w-lg grid-cols-2 gap-x-10 gap-y-3 sm:grid">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-3 text-lg font-medium">
                  <span className="size-2.5 rounded-full bg-[#7d95ff]" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </section>

          <section className="animate-fade-up [animation-delay:80ms]">
            <Outlet />
          </section>
        </div>
      </div>
    </div>
  )
}
