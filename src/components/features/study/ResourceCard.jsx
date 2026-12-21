import { Lock, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card } from '@/components/ui'
import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { tone as getTone } from '@/constants/theme'
import { formatStudyYear } from '@/constants/university'
import { useActivity } from '@/hooks/useActivity'
import { cn } from '@/utils/cn'
import { ResourceAvailability } from './ResourceAvailability'
import { SaveButton } from './SaveButton'

/** Learning resource card: type icon, title, author, subject · course, rating, availability, save. */
export function ResourceCard({ resource: r, linkState }) {
  const { isReserved } = useActivity()
  const type = RESOURCE_TYPES[r.type]
  const Icon = type.icon

  return (
    <Card as="article" padding="none" interactive className="group relative flex h-full flex-col p-5">
      <div className="flex items-start gap-3.5">
        <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-control bg-gradient-to-br text-white', getTone(type.tone).gradient)}>
          <Icon className="size-6 transition-transform duration-300 group-hover:scale-110" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge tone={type.tone} size="sm">
              {type.single}
            </Badge>
            {r.visibility === 'private' && (
              <Badge variant="outline" size="sm" icon={Lock}>
                Лише для вас
              </Badge>
            )}
          </span>
          <h3 className="mt-1.5 leading-snug font-bold transition-colors group-hover:text-link">
            <Link to={`/study/${r.id}`} state={linkState} className="after:absolute after:inset-0 after:content-['']">
              {r.title}
            </Link>
          </h3>
        </div>
        <SaveButton resourceId={r.id} className="relative z-10 -mt-1 -mr-2" />
      </div>
      {r.author && <p className="mt-2 truncate text-sm text-muted">{r.author}</p>}
      <p className="mt-0.5 text-sm text-subtle">
        {SUBJECTS[r.subject].label} · {formatStudyYear(r.course)}
      </p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <ResourceAvailability resource={r} reserved={isReserved(r.id)} />
        {r.rating > 0 && (
          <span className="flex items-center gap-1 text-sm font-semibold text-amber-fg">
            <span className="sr-only">Рейтинг</span>
            <Star className="size-3.5 fill-current" aria-hidden />
            {r.rating.toFixed(1)}
          </span>
        )}
      </div>
    </Card>
  )
}
