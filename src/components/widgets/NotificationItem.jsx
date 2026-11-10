import { NOTIFICATION_KINDS } from '@/constants/notifications'
import { tone } from '@/constants/theme'
import { cn } from '@/utils/cn'
import { formatRelative } from '@/utils/date'

/** One notification row — used in the header menu and the dashboard widget. */
export function NotificationItem({ notification: n, onSelect, role, className }) {
  const kind = NOTIFICATION_KINDS[n.kind] ?? NOTIFICATION_KINDS.announcement
  const Icon = kind.icon

  return (
    <button
      type="button"
      role={role}
      tabIndex={role ? -1 : undefined}
      onClick={() => onSelect(n)}
      className={cn(
        'group flex w-full items-start gap-3 rounded-control p-2.5 text-left transition-colors hover:bg-surface-2 focus:bg-surface-2 focus:outline-none',
        className,
      )}
    >
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-control', tone(kind.tone).soft)}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm leading-snug', n.read ? 'font-medium text-muted' : 'font-semibold text-fg')}>
          {n.title}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-meta text-muted">{n.text}</span>
        <span className="mt-1 block text-xs text-subtle">{formatRelative(n.createdAt)}</span>
      </span>
      {!n.read && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" role="img" aria-label="Непрочитане" />}
    </button>
  )
}
