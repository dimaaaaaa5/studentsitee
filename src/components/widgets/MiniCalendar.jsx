import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { cn } from '@/utils/cn'
import { dayKey, formatDayMonth, formatMonthYear, getMonthMatrix, isSameDay, isToday, WEEKDAYS_SHORT } from '@/utils/date'

/**
 * Compact month calendar (slide 2). Today is blue, days with events are amber,
 * the selected day gets a ring. Controlled `selected` / `onSelect`.
 */
export function MiniCalendar({ selected, onSelect, eventDays = new Set(), className }) {
  const [cursor, setCursor] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1))
  const weeks = useMemo(() => getMonthMatrix(cursor.getFullYear(), cursor.getMonth()), [cursor])

  const shiftMonth = (delta) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + delta, 1))

  return (
    <div className={className}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-heading" aria-live="polite">
          {formatMonthYear(cursor)}
        </h2>
        <div className="flex gap-1">
          <IconButton icon={ChevronLeft} label="Попередній місяць" size="sm" variant="ghost" onClick={() => shiftMonth(-1)} />
          <IconButton icon={ChevronRight} label="Наступний місяць" size="sm" variant="ghost" onClick={() => shiftMonth(1)} />
        </div>
      </div>

      <table className="w-full table-fixed border-separate border-spacing-y-1 text-center">
        <thead>
          <tr>
            {WEEKDAYS_SHORT.map((d) => (
              <th key={d} scope="col" className="pb-1 text-sm font-medium text-muted">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={dayKey(week[0])}>
              {week.map((day) => {
                const inMonth = day.getMonth() === cursor.getMonth()
                const today = isToday(day)
                const hasEvents = eventDays.has(dayKey(day))
                const isPast = day < new Date(new Date().setHours(0, 0, 0, 0))
                const isSelected = isSameDay(day, selected)
                return (
                  <td key={dayKey(day)} className="p-0">
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(day)
                        if (!inMonth) setCursor(new Date(day.getFullYear(), day.getMonth(), 1))
                      }}
                      aria-pressed={isSelected}
                      aria-label={`${formatDayMonth(day)}${hasEvents ? ', є події' : ''}${today ? ', сьогодні' : ''}`}
                      className={cn(
                        'mx-auto flex size-9 items-center justify-center rounded-[0.6rem] text-[0.9375rem] font-semibold tabular-nums transition-[background-color,color,box-shadow] duration-150',
                        !inMonth && 'text-subtle',
                        inMonth && !today && !hasEvents && 'text-fg hover:bg-surface-2',
                        hasEvents && !today && !isPast && 'bg-amber text-[#2a1d00] hover:brightness-110',
                        hasEvents && !today && isPast && 'bg-surface-2 text-muted opacity-70 hover:brightness-110',
                        today && 'bg-primary text-primary-fg',
                        isSelected && 'ring-2 ring-fg/80 ring-offset-2 ring-offset-surface',
                      )}
                    >
                      {day.getDate()}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
