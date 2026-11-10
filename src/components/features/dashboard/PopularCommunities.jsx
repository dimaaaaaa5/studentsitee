import { Check, Users } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { AccentListItem } from '@/components/widgets/AccentListItem'
import { ListSkeleton } from '@/components/widgets/ListSkeleton'
import { SectionCard } from '@/components/widgets/SectionCard'
import { COMMUNITY_CATEGORIES } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { useAsync } from '@/hooks/useAsync'
import { useOpenItem } from '@/hooks/useOpenItem'
import { getPopularCommunities } from '@/services/contentService'
import { formatCount, plural } from '@/utils/format'

export function PopularCommunities() {
  const { data, loading } = useAsync(() => getPopularCommunities(3))
  const open = useOpenItem()
  const { isJoined } = useActivity()

  return (
    <SectionCard title="Популярні спільноти" to="/communities">
      {loading ? (
        <ListSkeleton />
      ) : data.length === 0 ? (
        <EmptyState compact icon={Users} title="Спільнот поки немає" />
      ) : (
        <ul className="-mx-2 flex flex-col gap-1">
          {data.map((c) => (
            <AccentListItem
              key={c.id}
              tone={c.tone}
              title={c.name}
              meta={`${formatCount(c.members)} ${plural(c.members, ['учасник', 'учасники', 'учасників'])} · ${COMMUNITY_CATEGORIES[c.category].label}`}
              trailing={
                isJoined(c.id) && (
                  <span title="Ви учасник" role="img" aria-label="Ви учасник" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-green/15 text-green-fg">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                )
              }
              onClick={() => open('community', c.id)}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  )
}
