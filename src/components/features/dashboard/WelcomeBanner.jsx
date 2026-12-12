import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/utils/cn'
import { formatToday } from '@/utils/date'
import { plural } from '@/utils/format'
import { CampusIllustration } from './CampusIllustration'

/** "Привіт, Дмитре!" hero with today's summary. Night campus in the dark theme, day campus in the light one. */
export function WelcomeBanner({ name, eventsToday, unread }) {
  const { theme } = useTheme()
  const day = theme === 'light'
  const summary = []
  if (eventsToday > 0) summary.push(`${eventsToday} ${plural(eventsToday, ['подія', 'події', 'подій'])} сьогодні`)
  if (unread > 0) summary.push(`${unread} ${plural(unread, ['нове сповіщення', 'нові сповіщення', 'нових сповіщень'])}`)

  return (
    <section
      className={cn('relative isolate overflow-hidden rounded-card bg-hero p-6 shadow-card sm:p-8', day ? 'text-[#0f1a4a]' : 'text-white')}
      aria-label="Вітання"
    >
      <div className={cn('pointer-events-none absolute -top-24 -left-16 size-72 rounded-full blur-3xl', day ? 'bg-white/70' : 'bg-primary/40')} aria-hidden />
      <CampusIllustration variant={day ? 'day' : 'night'} className="pointer-events-none absolute right-0 bottom-0 -z-10 h-full max-h-56 w-auto opacity-25 @3xl:opacity-90" />
      <div className="relative max-w-md">
        <p className={cn('text-sm font-medium', day ? 'text-[#0f1a4a]/70' : 'text-white/70')}>{formatToday()}</p>
        <h1 className={cn('mt-2 text-title sm:text-[2.25rem]', day ? 'text-[#0f1a4a]' : 'text-white')}>Привіт, {name}!</h1>
        <p className={cn('mt-3 sm:text-lg', day ? 'text-[#0f1a4a]/80' : 'text-white/85')}>
          Твій простір у Політехніці. Знаходь можливості та будь частиною спільноти.
        </p>
        {summary.length > 0 && (
          <p
            className={cn(
              'mt-4 inline-flex rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 backdrop-blur-sm',
              day ? 'bg-white/60 ring-[#0f1a4a]/10' : 'bg-white/12 ring-white/20',
            )}
          >
            {summary.join(' · ')}
          </p>
        )}
      </div>
    </section>
  )
}
