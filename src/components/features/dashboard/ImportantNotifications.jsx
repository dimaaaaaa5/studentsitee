import { BellOff } from 'lucide-react'
import { EmptyState } from '@/components/ui'
import { ListSkeleton } from '@/components/widgets/ListSkeleton'
import { NotificationItem } from '@/components/widgets/NotificationItem'
import { SectionCard } from '@/components/widgets/SectionCard'
import { useNotifications } from '@/hooks/useNotifications'
import { useOpenItem } from '@/hooks/useOpenItem'

export function ImportantNotifications() {
  const { important, loading, markRead } = useNotifications()
  const open = useOpenItem()
  const unread = important.filter((n) => !n.read)

  return (
    <SectionCard
      title="Важливе"
      action={
        unread.length > 0 && (
          <button
            type="button"
            onClick={() => unread.forEach((n) => markRead(n.id))}
            className="rounded-md text-sm font-semibold text-link transition-colors hover:text-fg"
          >
            Позначити прочитаними
          </button>
        )
      }
    >
      {loading ? (
        <ListSkeleton />
      ) : important.length === 0 ? (
        <EmptyState compact icon={BellOff} title="Нічого термінового" description="Важливі сповіщення з’являться тут." />
      ) : (
        <div className="-mx-2.5 flex flex-col">
          {important.map((n) => (
            <NotificationItem
              key={n.id}
              notification={n}
              onSelect={() => {
                markRead(n.id)
                if (n.target) open(n.target.type, n.target.id)
              }}
            />
          ))}
        </div>
      )}
    </SectionCard>
  )
}
