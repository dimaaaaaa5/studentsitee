import { EVENT_TYPES } from '@/constants/categories'
import { tone } from '@/constants/theme'
import { cn } from '@/utils/cn'
import { formatTime } from '@/utils/date'

/** Colored event chip inside calendar cells (slide 4). */
export function EventPill({ event, onOpen, going = false, className }) {
  const past = new Date(event.startsAt) < new Date()
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onOpen(event)
      }}
      title={`${formatTime(event.startsAt)} ${event.title}`}
      className={cn(
        'flex w-full min-w-0 items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-left text-xs font-semibold transition-[filter,transform] hover:brightness-110 active:scale-[0.98]',
        tone(EVENT_TYPES[event.type].tone).solid,
        going && 'ring-2 ring-fg/70 ring-offset-1 ring-offset-surface',
                past && 'opacity-60 grayscale',
        className,
      )}
    >
      <span className="shrink-0">{formatTime(event.startsAt)}</span>
      <span className="truncate">{event.title}</span>
    </button>
  )
}
