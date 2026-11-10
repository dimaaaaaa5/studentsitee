import { formatToday } from '@/utils/date'
import { plural } from '@/utils/format'
import { CampusIllustration } from './CampusIllustration'

/** "Привіт, Дмитре!" hero with today's summary (slide 2). */
export function WelcomeBanner({ name, eventsToday, unread }) {
  const summary = []
  if (eventsToday > 0) summary.push(`${eventsToday} ${plural(eventsToday, ['подія', 'події', 'подій'])} сьогодні`)
  if (unread > 0) summary.push(`${unread} ${plural(unread, ['нове сповіщення', 'нові сповіщення', 'нових сповіщень'])}`)

  return (
    <section className="relative isolate overflow-hidden rounded-card bg-hero p-6 text-white shadow-card sm:p-8" aria-label="Вітання">
      <div className="pointer-events-none absolute -top-24 -left-16 size-72 rounded-full bg-primary/40 blur-3xl" aria-hidden />
      <CampusIllustration className="pointer-events-none absolute right-0 bottom-0 -z-10 h-full max-h-56 w-auto opacity-25 @3xl:opacity-90" />
      <div className="relative max-w-md">
        <p className="text-sm font-medium text-white/70">{formatToday()}</p>
        <h1 className="mt-2 text-title text-white sm:text-[2.25rem]">Привіт, {name}!</h1>
        <p className="mt-3 text-white/85 sm:text-lg">
          Твій простір у Політехніці. Знаходь можливості та будь частиною спільноти.
        </p>
        {summary.length > 0 && (
          <p className="mt-4 inline-flex rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-medium ring-1 ring-white/20 backdrop-blur-sm">
            {summary.join(' · ')}
          </p>
        )}
      </div>
    </section>
  )
}
