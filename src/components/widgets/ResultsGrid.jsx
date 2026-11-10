import { Card } from '@/components/ui'
import { cn } from '@/utils/cn'

/**
 * Shared list-page body: skeleton grid while loading, an empty state when there are no
 * results, otherwise a responsive grid of items. Columns respond to the content width.
 */
export function ResultsGrid({ loading, items, getKey = (item) => item.id, renderItem, skeleton, skeletonCount = 6, empty, gridClassName = 'gap-5 @2xl:grid-cols-2 @5xl:grid-cols-3' }) {
  if (loading) {
    return (
      <div className={cn('grid', gridClassName)} aria-busy="true" aria-label="Завантаження">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <div key={i}>{skeleton}</div>
        ))}
      </div>
    )
  }
  if (items.length === 0) return <Card padding="none">{empty}</Card>
  return (
    <ul className={cn('grid', gridClassName)}>
      {items.map((item) => (
        <li key={getKey(item)}>{renderItem(item)}</li>
      ))}
    </ul>
  )
}
