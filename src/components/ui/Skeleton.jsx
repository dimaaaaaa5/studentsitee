import { cn } from '@/utils/cn'
import { Spinner } from './Spinner'

/** Shimmering placeholder block. */
export function Skeleton({ className }) {
  return <div className={cn('skeleton rounded-control', className)} aria-hidden />
}

/** Card-shaped skeleton matching the announcement/event card layout. */
export function SkeletonCard({ className }) {
  return (
    <div className={cn('panel overflow-hidden', className)} aria-hidden>
      <Skeleton className="h-36 rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  )
}

/** Centered loader for whole pages / sections. */
export function PageLoader({ label = 'Завантаження…', className }) {
  return (
    <div role="status" className={cn('flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted', className)}>
      <Spinner size="lg" className="text-primary" label={label} />
      <span className="text-sm">{label}</span>
    </div>
  )
}
