import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui'
import { cn } from '@/utils/cn'

/** Titled dashboard panel with an optional "Усі →" link or custom action. */
export function SectionCard({ title, to, linkLabel = 'Усі', action, className, children }) {
  return (
    <Card as="section" aria-label={title} className={cn('flex flex-col', className)}>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="text-heading">{title}</h2>
        {action ??
          (to && (
            <Link
              to={to}
              className="group flex items-center gap-0.5 rounded-md text-sm font-semibold text-link transition-colors hover:text-fg"
            >
              {linkLabel}
              <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
      </header>
      {children}
    </Card>
  )
}
