import { CalendarX2, Check } from 'lucide-react'
import { Badge, EmptyState } from '@/components/ui'
import { ListSkeleton } from '@/components/widgets/ListSkeleton'
import { SectionCard } from '@/components/widgets/SectionCard'
import { EVENT_TYPES } from '@/constants/categories'
import { tone } from '@/constants/theme'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { usePreview } from '@/hooks/usePreview'
import { getUpcomingEvents } from '@/services/contentService'
import { cn } from '@/utils/cn'
import { formatMonthShort, formatTime, formatUpcoming } from '@/utils/date'

export function UpcomingEvents() {
  const { data, loading } = useAsync(() => getUpcomingEvents(4))
  const { openPreview } = usePreview()
  const { isGoing } = useActivity()

  return (
    <SectionCard title="Найближчі події" to="/events" linkLabel="Календар">
      {loading ? (
        <ListSkeleton rows={4} />
      ) : data.length === 0 ? (
        <EmptyState compact icon={CalendarX2} title="Найближчих подій немає" />
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {data.map((e) => {
            const type = EVENT_TYPES[e.type]
            const date = new Date(e.startsAt)
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => openPreview('event', e.id)}
                  className="group flex w-full items-center gap-3 rounded-control p-2 text-left transition-colors hover:bg-surface-2"
                >
                  <span className={cn('flex size-12 shrink-0 flex-col items-center justify-center rounded-control leading-none', tone(type.tone).soft)}>
                    <span className="text-lg font-bold">{date.getDate()}</span>
                    <span className="mt-0.5 text-[0.6875rem] font-semibold">{formatMonthShort(date)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold transition-colors group-hover:text-link">{e.title}</span>
                    <span className="mt-0.5 block truncate text-sm text-muted">
                      <span className="font-semibold text-link">{formatUpcoming(date)}, {formatTime(date)}</span> · {e.location}
                    </span>
                  </span>
                  {isGoing(e.id) && (
                    <Badge tone="green" size="sm" icon={Check} className="hidden @sm:inline-flex">
                      Ви йдете
                    </Badge>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}
