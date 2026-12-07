import { Landmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import { APP_NAME, UNIVERSITY_NAME } from '@/constants/navigation'
import { cn } from '@/utils/cn'

/** University-building mark + "LP Community / Львівська Політехніка". */
export function Logo({ to = '/', compact = false, className }) {
  return (
    <Link to={to} className={cn('group flex items-center gap-3 rounded-control', className)} aria-label={APP_NAME}>
      <Landmark className="size-8 shrink-0 text-link transition-transform duration-300 group-hover:-translate-y-0.5" strokeWidth={1.6} aria-hidden />
      {!compact && (
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-lg font-bold tracking-tight text-fg">{APP_NAME}</span>
          <span className="truncate text-meta text-muted">{UNIVERSITY_NAME}</span>
        </span>
      )}
    </Link>
  )
}
