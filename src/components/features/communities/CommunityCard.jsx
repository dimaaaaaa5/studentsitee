import { Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card } from '@/components/ui'
import { COMMUNITY_CATEGORIES } from '@/constants/categories'
import { tone as getTone } from '@/constants/theme'
import { useActivity } from '@/hooks/useActivity'
import { cn } from '@/utils/cn'
import { formatCount, plural } from '@/utils/format'
import { JoinButton } from './JoinButton'

/** Community card: icon, name, category, description, tags, member count and join toggle. */
export function CommunityCard({ community: c, linkState }) {
  const { isJoined } = useActivity()
  const cat = COMMUNITY_CATEGORIES[c.category]
  const Icon = cat.icon
  const members = c.members + (isJoined(c.id) ? 1 : 0)

  return (
    <Card as="article" padding="none" interactive className="group relative flex h-full flex-col overflow-hidden">
      <div className={cn('h-1.5 bg-gradient-to-r', getTone(c.tone).gradient)} aria-hidden />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3.5">
          <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-control bg-gradient-to-br text-white', getTone(c.tone).gradient)}>
            <Icon className="size-6" aria-hidden />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg leading-snug font-bold transition-colors group-hover:text-link">
              <Link to={`/communities/${c.id}`} state={linkState} className="after:absolute after:inset-0 after:content-['']">
                {c.name}
              </Link>
            </h3>
            <p className="mt-0.5 text-sm text-muted">{cat.label}</p>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{c.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {c.tags.map((t) => (
            <Badge key={t} variant="outline" size="sm">
              {t}
            </Badge>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <Users className="size-4 text-link" aria-hidden />
            <span>
              <strong className="font-semibold text-fg">{formatCount(members)}</strong> {plural(members, ['учасник', 'учасники', 'учасників'])}
            </span>
          </span>
          {/* Sits above the stretched link so it stays clickable */}
          <JoinButton communityId={c.id} size="sm" className="relative z-10" />
        </div>
      </div>
    </Card>
  )
}
