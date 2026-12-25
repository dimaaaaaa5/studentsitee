import { useEffect, useRef } from 'react'
import { Eye, Pin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card } from '@/components/ui'
import { CoverArt } from '@/components/widgets/CoverArt'
import { ContentRating } from '@/components/widgets/ContentRating'
import { ANNOUNCEMENT_CATEGORIES } from '@/constants/categories'
import { useNotifications } from '@/hooks/useNotifications'
import { formatShortDate } from '@/utils/date'
import { formatCount, plural } from '@/utils/format'

/** Announcement card (slide 3): gradient cover with category, title, excerpt, date · views. */
export function AnnouncementCard({ announcement: a, views, linkState }) {
  const cat = ANNOUNCEMENT_CATEGORIES[a.category]
  const count = views ?? a.views
  const coverRef = useRef(null)
  const { markTargetRead } = useNotifications()

  useEffect(() => {
    const cover = coverRef.current
    if (!cover || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          markTargetRead('announcement', a.id)
          observer.disconnect()
        }
      },
      { threshold: 0.5 },
    )
    observer.observe(cover)
    return () => observer.disconnect()
  }, [a.id, markTargetRead])

  return (
    <Card as="article" padding="none" interactive className="group relative flex h-full flex-col overflow-hidden">
      <div ref={coverRef}>
        <CoverArt tone={cat.tone} icon={cat.icon} badge={cat.short ?? cat.label} className="h-36"
          iconClassName="transition-transform duration-500 ease-smooth group-hover:scale-110 group-hover:-rotate-3">
          {a.pinned && (
            <Badge variant="overlay" icon={Pin} className="absolute top-3 right-3">
              Закріплено
            </Badge>
          )}
        </CoverArt>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg leading-snug font-bold transition-colors group-hover:text-link">
          <Link to={`/announcements/${a.id}`} state={linkState} className="after:absolute after:inset-0 after:content-['']">
            {a.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{a.excerpt}</p>
        <ContentRating type="announcement" id={a.id} ratingAverage={a.ratingAverage} ratingCount={a.ratingCount} myRating={a.myRating} />
        <p className="mt-auto flex flex-wrap items-center gap-x-1.5 pt-4 text-meta text-link">
          <time dateTime={a.publishedAt}>{formatShortDate(a.publishedAt)}</time>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Eye className="size-3.5" aria-hidden />
            {formatCount(count)} {plural(count, ['перегляд', 'перегляди', 'переглядів'])}
          </span>
          <span className="ml-auto truncate text-subtle">{a.author.name}</span>
        </p>
      </div>
    </Card>
  )
}
