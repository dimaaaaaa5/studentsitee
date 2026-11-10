import { Megaphone } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { ListSkeleton } from '@/components/widgets/ListSkeleton'
import { SectionCard } from '@/components/widgets/SectionCard'
import { ANNOUNCEMENT_CATEGORIES } from '@/constants/categories'
import { useAsync } from '@/hooks/useAsync'
import { useOpenItem } from '@/hooks/useOpenItem'
import { getLatestAnnouncements } from '@/services/contentService'
import { formatShortDate } from '@/utils/date'
import { formatCount, plural } from '@/utils/format'

export function LatestAnnouncements() {
  const { data, loading } = useAsync(() => getLatestAnnouncements(3))
  const open = useOpenItem()

  return (
    <SectionCard title="Оголошення" to="/announcements">
      {loading ? (
        <ListSkeleton />
      ) : data.length === 0 ? (
        <EmptyState compact icon={Megaphone} title="Оголошень поки немає" />
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {data.map((a) => (
            <AccentListItem
              key={a.id}
              tone={ANNOUNCEMENT_CATEGORIES[a.category].tone}
              title={a.title}
              meta={`${formatShortDate(a.publishedAt)} · ${formatCount(a.views)} ${plural(a.views, ['перегляд', 'перегляди', 'переглядів'])}`}
              onClick={() => open('announcement', a.id)}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
