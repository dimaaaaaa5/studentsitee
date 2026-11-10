import { Bell, CheckCheck } from 'lucide-react'
import { Dropdown, EmptyState, IconButton, Spinner } from '@/components/ui'
import { NotificationItem } from '@/components/widgets/NotificationItem'
import { useNotifications } from '@/hooks/useNotifications'
import { useOpenItem } from '@/hooks/useOpenItem'

/** Header bell: unread indicator + dropdown list. Selecting marks as read and opens the related item. */
export function NotificationsMenu() {
  const { notifications, unreadCount, loading, markRead, markAllRead } = useNotifications()
  const open = useOpenItem()

  return (
    <Dropdown
      align="end"
      width="w-[min(24rem,calc(100vw-2rem))]"
      trigger={(props) => (
        <IconButton
          {...props}
          icon={Bell}
          label={unreadCount ? `Сповіщення: ${unreadCount} непрочитаних` : 'Сповіщення'}
          dot={unreadCount > 0}
        />
      )}
    >
      {({ close }) => (
        <>
          <div className="flex items-center justify-between px-3 pt-2 pb-1">
            <p className="font-bold">
              Сповіщення{unreadCount > 0 && <span className="ml-1.5 text-sm font-medium text-muted">({unreadCount})</span>}
            </p>
            {unreadCount > 0 && (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={markAllRead}
                className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold text-link hover:bg-primary/10 focus:bg-primary/10 focus:outline-none"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                Прочитати всі
              </button>
            )}
          </div>
          {loading ? (
            <div className="flex justify-center py-8 text-muted">
              <Spinner />
            </div>
          ) : notifications.length === 0 ? (
            <EmptyState compact icon={Bell} title="Поки що тихо" description="Нові сповіщення з’являться тут." />
          ) : (
            <div className="max-h-[min(26rem,70vh)] overflow-y-auto">
              {notifications.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  role="menuitem"
                  onSelect={() => {
                    markRead(n.id)
                    close()
                    if (n.target) open(n.target.type, n.target.id)
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}
    </Dropdown>
  )
}
