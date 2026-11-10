import { Inbox } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Placeholder for empty lists, no search results, unfinished sections. */
export function EmptyState({ icon: Icon = Inbox, title, description, action, compact = false, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center animate-fade-up',
        compact ? 'gap-2 px-4 py-8' : 'gap-3 px-6 py-16',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center rounded-card bg-primary/12 text-link ring-1 ring-primary/20',
          compact ? 'size-11 [&_svg]:size-5' : 'size-16 [&_svg]:size-7',
        )}
      >
        <Icon aria-hidden />
      </div>
      {title && <h3 className={cn('font-bold', compact ? 'text-base' : 'text-heading')}>{title}</h3>}
      {description && <p className="max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
