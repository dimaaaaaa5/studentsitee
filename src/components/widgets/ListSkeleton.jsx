import { Skeleton } from '@/components/ui'

/** Placeholder rows while a list widget is loading. */
export function ListSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4 py-1" aria-busy="true" aria-label="Завантаження">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-3 pl-1">
          <Skeleton className="h-11 w-1 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  )
}
