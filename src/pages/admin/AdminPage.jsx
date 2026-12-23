import { Flag, Inbox, ShieldBan } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { useAuth } from '@/hooks/useAuth'
import { useQueryState } from '@/hooks/useQueryState'
import { cn } from '@/utils/cn'
import { BlacklistPanel } from './BlacklistPage'
import { FeedbackPanel } from './FeedbackPage'
import { ReportsPanel } from './ReportsPage'

const TABS = [
  { value: 'reports', label: 'Скарги', icon: Flag, Panel: ReportsPanel },
  { value: 'feedback', label: 'Відгуки', icon: Inbox, Panel: FeedbackPanel },
  { value: 'blacklist', label: 'Чорний список', icon: ShieldBan, Panel: BlacklistPanel },
]

/** Розділ адміністрації «Репорти»: скарги, відгуки й чорний список в одному місці. */
export default function AdminPage() {
  const { user } = useAuth()
  const [tab, setTab] = useQueryState('tab', 'reports')
  if (!user.isStaff) return <Navigate to="/" replace />
  const active = TABS.find((t) => t.value === tab) ?? TABS[0]
  const { Panel } = active

  return (
    <>
      <PageHeader title="Репорти" description="Скарги, відгуки студентів і чорний список." />
      <div role="tablist" aria-label="Розділи" className="mb-5 flex gap-1 overflow-x-auto rounded-control bg-surface-2 p-1 scrollbar-none">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={active.value === t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors',
              active.value === t.value ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
            )}
          >
            <t.icon className="size-4" aria-hidden />
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={active.label}>
        <Panel />
      </div>
    </>
  )
}
