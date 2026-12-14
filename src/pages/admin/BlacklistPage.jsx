import { useDeferredValue, useState } from 'react'
import { Ban, ShieldBan, ShieldCheck } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { BlockUserDialog } from '@/components/features/admin/BlockUserDialog'
import { Avatar, Badge, Button, Card, EmptyState, Skeleton } from '@/components/ui'
import { SearchField } from '@/components/widgets/SearchField'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { getBlockedStudents, unblockUser } from '@/services/adminService'
import { searchStudents } from '@/services/studentsService'
import { formatDayMonth } from '@/utils/date'

function StudentRow({ s, children }) {
  return (
    <li className="flex flex-col gap-3 rounded-control p-3 sm:flex-row sm:items-center">
      <Link to={`/students/${s.id}`} className="flex min-w-0 flex-1 items-center gap-3 hover:underline">
        <Avatar name={s.fullName} src={s.avatarUrl} tone={s.avatarTone} size="sm" />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{s.fullName}</span>
          <span className="block truncate text-xs text-muted">{s.email}</span>
        </span>
      </Link>
      {children}
    </li>
  )
}

/** Чорний список: заблоковані студенти та блокування нових (лише для адміністрації). */
export default function BlacklistPage() {
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const [q, setQ] = useState('')
  const query = useDeferredValue(q)
  const [toBlock, setToBlock] = useState(null)
  const [error, setError] = useState('')
  const { data: blocked, loading } = useAsync(getBlockedStudents, `blocked:${version}`)
  const { data: found } = useAsync(() => (query.trim() ? searchStudents(query) : Promise.resolve([])), `${query}:${version}`)
  const reload = () => setVersion((v) => v + 1)

  if (!user.isStaff) return <Navigate to="/" replace />

  const unblock = async (id) => {
    setError('')
    try {
      await unblockUser(id)
      reload()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <PageHeader title="Чорний список" description="Заблоковані студенти не можуть увійти на сайт, а їхні профілі позначені як заблоковані." />
      {error && (
        <p role="alert" className="mb-4 rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
          {error}
        </p>
      )}

      <div className="flex max-w-3xl flex-col gap-5">
        <Card as="section" aria-label="Заблокувати студента" className="p-5 sm:p-6">
          <h2 className="mb-3 text-heading">Заблокувати студента</h2>
          <SearchField value={q} onChange={setQ} placeholder="Ім’я, прізвище або спеціальність…" label="Пошук студента" />
          {query.trim() && (
            <ul className="mt-3 flex flex-col">
              {(found ?? []).map((s) => (
                <StudentRow key={s.id} s={s}>
                  {s.blockedAt ? (
                    <Badge tone="danger">Заблоковано</Badge>
                  ) : s.role === 'student' ? (
                    <Button size="sm" variant="ghost" leftIcon={Ban} onClick={() => setToBlock(s)} className="text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
                      Заблокувати
                    </Button>
                  ) : (
                    <Badge tone="primary">Адміністрація</Badge>
                  )}
                </StudentRow>
              ))}
              {found?.length === 0 && <li className="py-4 text-center text-sm text-muted">Нікого не знайдено</li>}
            </ul>
          )}
        </Card>

        <Card as="section" aria-label="Заблоковані" padding="none">
          <h2 className="px-5 pt-5 text-heading sm:px-6">Заблоковані {blocked && <span className="text-base font-medium text-muted">({blocked.length})</span>}</h2>
          {loading ? (
            <div className="p-5">
              <Skeleton className="h-16 rounded-control" />
            </div>
          ) : blocked.length === 0 ? (
            <EmptyState compact icon={ShieldCheck} title="Чорний список порожній" description="Тут з’являться заблоковані студенти." />
          ) : (
            <ul className="flex flex-col p-2 sm:p-3">
              {blocked.map((s) => (
                <StudentRow key={s.id} s={s}>
                  <span className="flex flex-col items-start gap-2 sm:items-end">
                    <span className="text-xs text-muted">
                      з {formatDayMonth(s.blockedAt)}
                      {s.blockedReason && ` · ${s.blockedReason}`}
                    </span>
                    <Button size="sm" variant="secondary" leftIcon={ShieldBan} onClick={() => unblock(s.id)}>
                      Розблокувати
                    </Button>
                  </span>
                </StudentRow>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <BlockUserDialog student={toBlock} open={Boolean(toBlock)} onClose={() => setToBlock(null)} onBlocked={reload} />
    </>
  )
}
