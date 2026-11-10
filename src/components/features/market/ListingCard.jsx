import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card } from '@/components/ui'
import { CoverArt } from '@/components/widgets/CoverArt'
import { CONDITIONS, MARKET_CATEGORIES } from '@/constants/categories'
import { cn } from '@/utils/cn'
import { formatRelative } from '@/utils/date'
import { formatPrice } from '@/utils/format'
import { FavoriteButton } from './FavoriteButton'

/**
 * Marketplace card: category cover, price, title, condition, location · time, favorite.
 * With `to={null}` it renders as a static preview (create form).
 */
export function ListingCard({ listing: l, linkState, to = `/market/${l.id}` }) {
  const cat = MARKET_CATEGORIES[l.category]
  const condition = l.condition && CONDITIONS[l.condition]

  return (
    <Card as="article" padding="none" interactive={Boolean(to)} className={cn('group relative flex h-full flex-col overflow-hidden', l.sold && 'opacity-60')}>
      <CoverArt tone={cat.tone} icon={cat.icon} badge={cat.short ?? cat.label} className="h-32" iconClassName="transition-transform duration-500 group-hover:scale-110">
        {to && <FavoriteButton listingId={l.id} className="absolute top-2.5 right-2.5 z-10" />}
        {l.sold && <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-center text-xs font-bold tracking-widest text-white uppercase">Продано</span>}
      </CoverArt>
      <div className="flex flex-1 flex-col p-4">
        <p className={cn('text-xl font-extrabold', l.price === 0 ? 'text-green-fg' : 'text-fg')}>
          {formatPrice(l)}
          {l.negotiable && <span className="ml-2 align-middle text-xs font-medium text-muted">торг</span>}
        </p>
        <h3 className="mt-1 line-clamp-2 leading-snug font-semibold break-words transition-colors group-hover:text-link">
          {to ? (
            <Link to={to} state={linkState} className="after:absolute after:inset-0 after:content-['']">
              {l.title || 'Назва оголошення'}
            </Link>
          ) : (
            l.title || 'Назва оголошення'
          )}
        </h3>
        {condition && (
          <Badge tone={condition.tone} size="sm" className="mt-2 self-start">
            {condition.label}
          </Badge>
        )}
        <p className="mt-auto flex items-center gap-1.5 truncate pt-3 text-xs text-subtle">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{l.location || 'Місце'}</span>
          {l.createdAt && <span className="ml-auto shrink-0">{formatRelative(l.createdAt)}</span>}
        </p>
      </div>
    </Card>
  )
}
