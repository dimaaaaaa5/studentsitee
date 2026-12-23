import { useMemo, useState } from 'react'
import { CalendarDays, Check, ExternalLink, Flag, FolderKanban, RotateCcw, StickyNote, Trash2, X } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { Badge, Button, Card, ChipGroup, ConfirmDialog, EmptyState, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useOpenItem } from '@/hooks/useOpenItem'
import { deleteBoardPost } from '@/services/boardService'
import { deleteEvent } from '@/services/eventsService'
import { deleteMyProject } from '@/services/projectsService'
import { REPORT_REASONS, REPORT_TARGETS, getReports, setReportStatus } from '@/services/reportService'
import { formatRelative } from '@/utils/date'
import { plural } from '@/utils/format'

const STATUS_OPTIONS = [
  { value: 'new', label: 'Нові' },
  { value: 'reviewed', label: 'Розглянуті' },
  { value: 'dismissed', label: 'Відхилені' },
]

const deleteTarget = { post: deleteBoardPost, project: deleteMyProject, event: deleteEvent }
const KIND_ICONS = { post: StickyNote, project: FolderKanban, event: CalendarDays }
const KIND_TITLES = { post: 'Оголошення Студ-дошки', project: 'Проєкт', event: 'Подія' }

/** Скарги на один і той самий об'єкт — разом, найбільше скарг і найсвіжіші зверху. */
function groupReports(reports) {
  const groups = new Map()
  for (const r of reports) {
    const key = r.target ? `${r.kind}:${r.target.id}` : `missing:${r.id}`
    const g = groups.get(key) ?? { key, kind: r.kind, target: r.target, reports: [] }
    g.reports.push(r)
    groups.set(key, g)
  }
  const latest = (g) => Math.max(...g.reports.map((r) => new Date(r.createdAt).getTime()))
  return [...groups.values()].sort((a, b) => b.reports.length - a.reports.length || latest(b) - latest(a))
}

function TargetGroup({ group, status, onStatusAll, onDelete }) {
  const { kind, target, reports } = group
  const label = REPORT_TARGETS[kind]
  const Icon = KIND_ICONS[kind] ?? Flag
  const open = useOpenItem()
  const [confirm, setConfirm] = useState(false)
  const reasons = [...new Set(reports.map((r) => REPORT_REASONS[r.reason] ?? r.reason))]

  return (
    <Card as="article" className="flex flex-col gap-4 p-5">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
          <Icon className="size-4" aria-hidden />
          {KIND_TITLES[kind]}
        </span>
        <Badge tone="danger" icon={Flag}>
          {reports.length} {plural(reports.length, ['скарга', 'скарги', 'скарг'])}
        </Badge>
      </header>

      {target ? (
        <div>
          <p className="text-lg font-bold break-words">{target.title}</p>
          {target.text && <p className="mt-1 line-clamp-4 text-sm break-words whitespace-pre-line text-fg/90">{target.text}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            {target.ownerId && (
              <span>
                Автор:{' '}
                <Link to={`/students/${target.ownerId}`} className="font-medium hover:underline">
                  {target.authorName}
                </Link>
              </span>
            )}
            <span>Причини: {reasons.join(', ')}</span>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted">Матеріал уже видалено або недоступний.</p>
      )}

      <ul className="flex flex-col divide-y divide-line rounded-control border border-line" aria-label="Скарги">
        {reports.map((r) => (
          <li key={r.id} className="flex flex-col gap-1 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                <Link to={`/students/${r.reporter.id}`} className="font-semibold hover:underline">
                  {r.reporter.name}
                </Link>
                <span className="text-muted"> · {REPORT_REASONS[r.reason] ?? r.reason}</span>
              </span>
              <time dateTime={r.createdAt} className="text-xs text-subtle">
                {formatRelative(r.createdAt)}
              </time>
            </div>
            {r.description && <p className="text-sm break-words whitespace-pre-line text-fg/90">{r.description}</p>}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        {status === 'new' ? (
          <>
            <Button size="sm" variant="secondary" leftIcon={Check} onClick={() => onStatusAll('reviewed')}>
              Розглянуто
            </Button>
            <Button size="sm" variant="ghost" leftIcon={X} onClick={() => onStatusAll('dismissed')}>
              Відхилити
            </Button>
          </>
        ) : (
          <Button size="sm" variant="ghost" leftIcon={RotateCcw} onClick={() => onStatusAll('new')}>
            Повернути в нові
          </Button>
        )}
        {target && kind !== 'post' && (
          <Button size="sm" variant="ghost" leftIcon={ExternalLink} onClick={() => open(kind, target.id)}>
            Відкрити
          </Button>
        )}
        {target && (
          <Button size="sm" variant="ghost" leftIcon={Trash2} onClick={() => setConfirm(true)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
            Видалити {label}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          onDelete()
        }}
        title={`Видалити ${label}?`}
        description={`«${target?.title}» буде видалено разом з усіма скаргами на нього.`}
      />
    </Card>
  )
}

/** Стара адреса /admin/reports веде у вкладку розділу «Репорти». */
export default function ReportsPage() {
  return <Navigate to="/admin?tab=reports" replace />
}

/** Скарги на оголошення, проєкти та події — згруповані за об'єктом (вкладка розділу «Репорти»). */
export function ReportsPanel() {
  const [status, setStatus] = useState('new')
  const [version, setVersion] = useState(0)
  const [error, setError] = useState('')
  const { data, loading, error: loadError } = useAsync(() => getReports(status), `${status}:${version}`)
  const reload = () => setVersion((v) => v + 1)
  const groups = useMemo(() => groupReports(data ?? []), [data])

  const act = async (action) => {
    setError('')
    try {
      await action()
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <p className="mb-4 text-sm text-muted">Скарги студентів на оголошення Студ-дошки, проєкти та події. Скарги на один об'єкт зібрані в одну картку.</p>
      <ChipGroup label="Статус" options={STATUS_OPTIONS} value={status} onChange={setStatus} className="mb-4" />

      {error && (
        <p role="alert" className="mb-4 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
          {error}
        </p>
      )}

      {loadError ? (
        <p role="alert" className="text-sm text-danger-fg">{loadError.message}</p>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-48 rounded-card" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <Card padding="none">
          <EmptyState compact icon={Flag} title="Скарг немає" description="Тут з'являться скарги студентів." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2">
          {groups.map((g) => (
            <TargetGroup
              key={g.key}
              group={g}
              status={status}
              onStatusAll={(s) => act(() => Promise.all(g.reports.map((r) => setReportStatus(r.id, s))))}
              onDelete={() => act(() => deleteTarget[g.kind](g.target.id))}
            />
          ))}
        </div>
      )}
    </>
  )
}
