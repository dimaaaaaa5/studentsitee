import { useState } from 'react'
import { Check, Flag, RotateCcw, Trash2, X } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { Badge, Button, Card, ChipGroup, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { deleteBoardPost } from '@/services/boardService'
import { REPORT_REASONS, getReports, setReportStatus } from '@/services/reportService'
import { formatRelative } from '@/utils/date'

const STATUS_OPTIONS = [
  { value: 'new', label: 'Нові' },
  { value: 'reviewed', label: 'Розглянуті' },
  { value: 'dismissed', label: 'Відхилені' },
]

function ReportCard({ r, onStatus, onDeletePost }) {
  const [confirm, setConfirm] = useState(false)
  return (
    <Card as="article" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge tone="danger" icon={Flag}>
          {REPORT_REASONS[r.reason] ?? r.reason}
        </Badge>
        <time dateTime={r.createdAt} className="text-xs text-subtle">
          {formatRelative(r.createdAt)}
        </time>
      </div>

      {r.description && <p className="text-sm break-words whitespace-pre-line">{r.description}</p>}
      <p className="text-xs text-muted">
        Скаржиться:{' '}
        <Link to={`/students/${r.reporter.id}`} className="font-medium hover:underline">
          {r.reporter.name}
        </Link>
      </p>

      <div className="rounded-control border border-line p-3">
        {r.post ? (
          <>
            <p className="font-semibold break-words">{r.post.title}</p>
            {r.post.text && <p className="mt-1 text-sm break-words whitespace-pre-line text-fg/90">{r.post.text}</p>}
            <p className="mt-2 text-xs text-muted">
              Автор:{' '}
              <Link to={`/students/${r.post.ownerId}`} className="font-medium hover:underline">
                {r.post.authorName}
              </Link>
            </p>
          </>
        ) : (
          <p className="text-sm text-muted">Оголошення вже видалено.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {r.status === 'new' ? (
          <>
            <Button size="sm" variant="secondary" leftIcon={Check} onClick={() => onStatus('reviewed')}>
              Розглянуто
            </Button>
            <Button size="sm" variant="ghost" leftIcon={X} onClick={() => onStatus('dismissed')}>
              Відхилити
            </Button>
          </>
        ) : (
          <Button size="sm" variant="ghost" leftIcon={RotateCcw} onClick={() => onStatus('new')}>
            Повернути в нові
          </Button>
        )}
        {r.post && (
          <Button size="sm" variant="ghost" leftIcon={Trash2} onClick={() => setConfirm(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
            Видалити оголошення
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          onDeletePost()
        }}
        title="Видалити оголошення?"
        description="Оголошення зникне з дошки разом з усіма скаргами на нього."
      />
    </Card>
  )
}

/** Скарги на оголошення Студ-дошки (лише для адміністрації). */
export default function ReportsPage() {
  const { user } = useAuth()
  const [status, setStatus] = useState('new')
  const [version, setVersion] = useState(0)
  const [error, setError] = useState('')
  const { data, loading } = useAsync(() => getReports(status), `${status}:${version}`)
  const reload = () => setVersion((v) => v + 1)

  if (!user.isStaff) return <Navigate to="/" replace />

  const act = async (action) => {
    setError('')
    try {
      await action()
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  const reports = data ?? []

  return (
    <>
      <PageHeader title="Скарги" description="Скарги студентів на оголошення Студ-дошки. Відгуки та ідеї надходять окремо." />
      <ChipGroup label="Статус" options={STATUS_OPTIONS} value={status} onChange={setStatus} className="mb-4" />

      {error && (
        <p role="alert" className="mb-4 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-48 rounded-card" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <Card padding="none">
          <EmptyState compact icon={Flag} title="Скарг немає" description="Тут з'являться скарги студентів на оголошення." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
          {reports.map((r) => (
            <ReportCard
              key={r.id}
              r={r}
              onStatus={(s) => act(() => setReportStatus(r.id, s))}
              onDeletePost={() => act(() => deleteBoardPost(r.post.id))}
            />
          ))}
        </div>
      )}
    </>
  )
}