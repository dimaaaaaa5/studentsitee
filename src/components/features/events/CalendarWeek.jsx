import { MapPin } from 'lucide-react'
import { EVENT_TYPES } from '@/constants/categories'
import { tone } from '@/constants/theme'
import { cn } from '@/utils/cn'
import { addDays, dayKey, formatTime, isSameDay, isToday, WEEKDAYS_SHORT } from '@/utils/date'

/** Week view: 7 day columns on wide screens, stacked days on narrow ones. */
export function CalendarWeek({ weekStart, selected, eventsByDay, onSelectDay, onOpenEvent, isGoing }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div className="grid gap-2 @3xl:grid-cols-7">
      {days.map((day, i) => {
        const events = eventsByDay.get(dayKey(day)) ?? []
        const isSel = isSameDay(day, selected)
        return (
          <section
            key={dayKey(day)}
            aria-label={day.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' })}
            className={cn(
              'flex min-w-0 flex-col gap-2 rounded-control border p-2 @3xl:min-h-80',
              isSel ? 'border-primary bg-primary/10' : 'border-line bg-field/30',
            )}
          >
            <button
              type="button"
              onClick={() => onSelectDay(day)}
              className="flex items-center gap-2 rounded-md p-1 text-left transition-colors hover:bg-surface-2 @3xl:flex-col @3xl:gap-1"
            >
              <span className="text-sm font-medium text-muted">{WEEKDAYS_SHORT[i]}</span>
              <span
                className={cn(
                  'flex size-8 items-center justify-center rounded-full text-base font-bold tabular-nums',
                  isToday(day) && 'bg-primary text-primary-fg',
                )}
              >
                {day.getDate()}
              </span>
              <span className="ml-auto text-xs text-subtle @3xl:hidden">{events.length ? `${events.length} под.` : ''}</span>
            </button>
            {events.map((e) => {
              const t = tone(EVENT_TYPES[e.type].tone)
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onOpenEvent(e)}
                  className={cn(
                    'relative flex flex-col gap-0.5 overflow-hidden rounded-md bg-surface py-2 pr-2 pl-3 text-left shadow-card transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-glow',
                    isGoing(e.id) && 'ring-1 ring-success/60',
                  )}
                >
                  <span className={cn('absolute inset-y-0 left-0 w-1', t.bar)} aria-hidden />
                  <span className={cn('text-xs font-bold', t.text)}>{formatTime(e.startsAt)}</span>
                  <span className="text-sm leading-snug font-semibold [overflow-wrap:anywhere] hyphens-auto">{e.title}</span>
                  <span className="flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin className="size-3 shrink-0" aria-hidden />
                    <span className="truncate">{e.location}</span>
                  </span>
                </button>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
