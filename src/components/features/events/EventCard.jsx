import { Check, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui'
import { CoverArt } from '@/components/widgets/CoverArt'
import { EVENT_TYPES } from '@/constants/categories'
import { cn } from '@/utils/cn'
import { formatTime } from '@/utils/date'

/** Event card with gradient cover and time badge (right panel on slide 4). */
export function EventCard({ event, going = false, onOpen, compact = false }) {
  const type = EVENT_TYPES[event.type]
  const past = new Date(event.startsAt) < new Date()
  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      className={cn(
        'group panel flex w-full flex-col overflow-hidden text-left shadow-card transition-[transform,box-shadow,border-color] duration-300 ease-smooth hover:-translate-y-0.5 hover:border-line-strong hover:shadow-glow',
        past && 'opacity-60 grayscale',
      )}    
      >
      <CoverArt tone={type.tone} icon={type.icon} className={compact ? 'h-24' : 'h-32'} iconClassName="transition-transform duration-500 group-hover:scale-110">
        <Badge tone="primary" variant="solid" className="absolute top-3 left-3">
          {formatTime(event.startsAt)}
        </Badge>
        {going && (
          <Badge variant="overlay" icon={Check} className="absolute top-3 right-3">
            Ви йдете
          </Badge>
        )}
      </CoverArt>
      <span className="flex flex-col gap-1.5 p-4">
        <span className="text-lg leading-snug font-bold transition-colors group-hover:text-link">{event.title}</span>
        {!compact && <span className="line-clamp-2 text-sm text-muted">{event.description}</span>}
        <span className={cn('flex items-center gap-1.5 text-meta text-link')}>
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          {event.location}
        </span>
      </span>
    </button>
  )
}
