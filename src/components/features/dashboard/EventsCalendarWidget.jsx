import { useMemo, useState } from 'react'
import { Card, Skeleton } from '@/components/ui'
import { MiniCalendar } from '@/components/widgets/MiniCalendar'
import { useAsync } from '@/hooks/useAsync'
import { usePreview } from '@/hooks/usePreview'
import { getEvents } from '@/services/contentService'
import { dayKey, formatDayMonth, formatTime, isSameDay } from '@/utils/date'

/** Mini calendar + events of the selected day ("Події 15 жовтня" on slide 2). */
export function EventsCalendarWidget() {
  const { data: events = [], loading } = useAsync(getEvents)
  const [selected, setSelected] = useState(() => new Date())
  const { openPreview } = usePreview()

  const eventDays = useMemo(() => new Set(events.map((e) => dayKey(e.startsAt))), [events])
  const dayEvents = events.filter((e) => isSameDay(e.startsAt, selected))

  return (
    <Card as="section" aria-label="Календар подій" className="p-5">
      <MiniCalendar selected={selected} onSelect={setSelected} eventDays={eventDays} />
      <div className="mt-3 border-t border-line pt-3">
        <h3 className="mb-1.5 font-bold text-link">Події {formatDayMonth(selected)}</h3>
        {loading ? (
          <Skeleton className="h-5 w-3/4" />
        ) : dayEvents.length === 0 ? (
          <p className="py-1 text-sm text-muted">Подій немає</p>
        ) : (
          <ul className="-mx-2 flex flex-col">
            {dayEvents.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => openPreview('event', e.id)}
                  className="flex w-full items-baseline gap-3 rounded-control px-2 py-1.5 text-left transition-colors hover:bg-surface-2"
                >
                  <span className="font-bold text-link tabular-nums">{formatTime(e.startsAt)}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{e.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
