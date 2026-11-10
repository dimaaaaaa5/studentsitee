/* oxlint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the cell click is a mouse shortcut; each day has a focusable button */
import { EVENT_TYPES } from '@/constants/categories'
import { tone } from '@/constants/theme'
import { cn } from '@/utils/cn'
import { dayKey, formatDayMonth, getMonthMatrix, isSameDay, isToday, WEEKDAYS_SHORT } from '@/utils/date'
import { EventPill } from './EventPill'

const MAX_PILLS = 2

/**
 * Month grid (slide 4). Wide: event pills per day + "+N"; narrow: colored dots.
 * Clicking a day selects it; clicking a pill opens the event.
 */
export function CalendarMonth({ month, selected, eventsByDay, onSelectDay, onOpenEvent, isGoing }) {
  const weeks = getMonthMatrix(month.getFullYear(), month.getMonth())

  return (
    <div role="group" aria-label="Календар на місяць" className="overflow-hidden rounded-control border border-line">
      <div className="grid grid-cols-7 border-b border-line bg-field/40" aria-hidden>
        {WEEKDAYS_SHORT.map((d) => (
          <div key={d} className="py-2 text-center text-sm font-medium text-muted">
            {d}
          </div>
        ))}
      </div>
      {weeks.map((week) => (
        <div key={dayKey(week[0])} className="grid grid-cols-7 border-b border-line last:border-b-0">
          {week.map((day) => {
            const key = dayKey(day)
            const events = eventsByDay.get(key) ?? []
            const inMonth = day.getMonth() === month.getMonth()
            const today = isToday(day)
            const isSel = isSameDay(day, selected)
            return (
              <div
                key={key}
                // Mouse convenience: the whole cell selects the day; keyboard users use the day button.
                onClick={() => onSelectDay(day)}
                className={cn(
                  'group relative flex min-h-16 cursor-pointer flex-col gap-1 border-r border-line p-1.5 transition-colors last:border-r-0 @3xl:min-h-28 @3xl:p-2',
                  inMonth ? 'hover:bg-surface-2/60' : 'bg-field/30',
                  isSel && 'bg-primary/10 ring-2 ring-primary ring-inset',
                )}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectDay(day)
                  }}
                  aria-pressed={isSel}
                  aria-label={`${formatDayMonth(day)}${events.length ? `, подій: ${events.length}` : ''}`}
                  className={cn(
                    'flex size-7 items-center justify-center self-start rounded-full text-sm font-semibold tabular-nums transition-colors',
                    !inMonth && 'text-subtle',
                    today ? 'bg-primary text-primary-fg' : 'hover:bg-surface-3',
                  )}
                >
                  {day.getDate()}
                </button>

                {/* Wide: pills */}
                <div className="hidden min-w-0 flex-col gap-1 @3xl:flex">
                  {events.slice(0, MAX_PILLS).map((e) => (
                    <EventPill key={e.id} event={e} onOpen={onOpenEvent} going={isGoing(e.id)} />
                  ))}
                  {events.length > MAX_PILLS && (
                    <button
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation()
                        onSelectDay(day)
                      }}
                      className="self-start rounded px-1 text-xs font-semibold text-link hover:underline"
                    >
                      +{events.length - MAX_PILLS} ще
                    </button>
                  )}
                </div>

                {/* Narrow: dots */}
                {events.length > 0 && (
                  <div className="flex flex-wrap gap-0.5 px-1 @3xl:hidden" aria-hidden>
                    {events.slice(0, 4).map((e) => (
                      <span key={e.id} className={cn('size-1.5 rounded-full', tone(EVENT_TYPES[e.type].tone).bar)} />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
