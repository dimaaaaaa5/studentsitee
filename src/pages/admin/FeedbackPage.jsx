import { useRef, useState } from 'react'
import { Reply, Trash2 } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { FeedbackCard } from '@/components/features/feedback/FeedbackCard'
import { RaccoonIcon } from '@/components/features/feedback/RaccoonIcon'
import { Button, Card, ConfirmDialog, EmptyState, Select, Skeleton, Textarea } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { deleteFeedback, FEEDBACK_STATUSES, getFeedback, updateFeedback } from '@/services/feedbackService'

const SCORES = [1, 2, 3, 4, 5]
const RATING_FILTERS = [
  { value: 'all', label: 'Усі' },
  ...SCORES.map((value) => ({ value, label: String(value) })),
  { value: 'unrated', label: 'Без оцінки' },
]
const STATUS_FILTERS = [{ value: 'all', label: 'Усі' }, ...FEEDBACK_STATUSES]

/** Staff can delete a feedback entry (spam, insults). */
function DeleteFeedback({ entry, onDeleted }) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  return (
    <>
      <Button variant="ghost" size="sm" leftIcon={Trash2} onClick={() => setOpen(true)} className="self-start text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
        Видалити відгук
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => {
          setOpen(false)
          setError('')
        }}
        onConfirm={async () => {
          try {
            await deleteFeedback(entry.id)
            setOpen(false)
            onDeleted(entry.id)
          } catch (err) {
            setError(err.message)
          }
        }}
        title="Видалити відгук?"
        description={`Відгук${entry.author ? ` від ${entry.author}` : ''} буде видалено без можливості відновлення. Автор більше не бачитиме його в «Моїх відгуках».`}
      >
        {error && (
          <p role="alert" className="text-sm text-danger-fg">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </>
  )
}

function FeedbackEditor({ entry, onSaved, onReload, onStart, saved }) {
  const [editing, setEditing] = useState(false)
  const [status, setStatus] = useState(entry.status)
  const [reply, setReply] = useState(entry.reply ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const pending = useRef(false)
  const changed = status !== entry.status || reply.trim() !== (entry.reply ?? '')
  const canSave = changed && (!editing || Boolean(reply.trim()))

  function reset() {
    setEditing(false)
    setStatus(entry.status)
    setReply(entry.reply ?? '')
    setError('')
  }

  async function save(event) {
    event.preventDefault()
    if (!canSave || pending.current) return
    pending.current = true
    onStart()
    setSaving(true)
    setError('')
    try {
      const updated = await updateFeedback(entry, { status, reply })
      setEditing(false)
      setStatus(updated.status)
      setReply(updated.reply ?? '')
      onSaved(updated)
    } catch (err) {
      setError(/[а-яіїєґ]/i.test(err.message) ? err.message : 'Не вдалося зберегти зміни. Спробуйте ще раз.')
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="border-t border-line pt-4">
      <fieldset disabled={saving} className="flex min-w-0 flex-col gap-3">
        {saved && !editing && !changed && !error && <p role="status" className="text-sm text-green-fg">Зміни збережено.</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Select label="Статус" size="sm" options={FEEDBACK_STATUSES} value={status} onChange={setStatus} />
          {!editing && (
            <Button size="sm" variant="secondary" leftIcon={Reply} onClick={() => setEditing(true)}>
              {entry.reply ? 'Редагувати відповідь' : 'Відповісти'}
            </Button>
          )}
        </div>
        {editing && (
          <Textarea
            label="Відповідь адміністрації"
            placeholder="Напишіть відповідь автору відгуку…"
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            required
            rows={3}
          />
        )}
        {error && (
          <div role="alert" className="flex flex-wrap items-center gap-2 text-sm text-danger-fg">
            {error}
            <Button variant="ghost" size="sm" onClick={onReload}>Скинути чернетки й оновити список</Button>
          </div>
        )}
        {(editing || changed) && (
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={reset}>Скасувати</Button>
            <Button type="submit" size="sm" disabled={!canSave} loading={saving}>
              {saving ? 'Збереження…' : editing && !entry.reply ? 'Надіслати відповідь' : 'Зберегти зміни'}
            </Button>
          </div>
        )}
      </fieldset>
    </form>
  )
}

function FeedbackList() {
  const [rating, setRating] = useState('all')
  const [status, setStatus] = useState('all')
  const [updates, setUpdates] = useState({})
  const [savedId, setSavedId] = useState(null)
  const [deletedIds, setDeletedIds] = useState([])
  const [version, setVersion] = useState(0)
  const { data: initial, loading, error } = useAsync(getFeedback, version)

  function reload() {
    setUpdates({})
    setSavedId(null)
    setDeletedIds([])
    setVersion((current) => current + 1)
  }

  function handleSaved(updated) {
    setUpdates((current) => ({ ...current, [updated.id]: updated }))
    setSavedId(updated.id)
  }

  if (loading) {
    return (
      <div role="status" className="flex flex-col gap-5">
        <span className="sr-only">Завантаження відгуків…</span>
        <Skeleton className="h-40 rounded-card" />
        <Skeleton className="h-56 rounded-card" />
      </div>
    )
  }

  if (error) {
    return (
      <Card role="alert">
        <p className="mb-3 text-danger-fg">Не вдалося завантажити відгуки.</p>
        <Button variant="secondary" onClick={reload}>Спробувати ще раз</Button>
      </Card>
    )
  }

  const entries = initial.filter((entry) => !deletedIds.includes(entry.id)).map((entry) => updates[entry.id] ?? entry)
  const rated = entries.filter((entry) => entry.rating != null)
  const average = rated.length ? rated.reduce((sum, entry) => sum + entry.rating, 0) / rated.length : null
  const filtered = entries.filter((entry) =>
    (status === 'all' || entry.status === status) &&
    (rating === 'all' || (rating === 'unrated' ? entry.rating == null : entry.rating === rating)),
  )

  return (
    <div className="flex flex-col gap-5">
      <Card as="section" aria-label="Статистика та фільтри">
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-muted">Усього відгуків</dt>
            <dd className="mt-1 text-heading">{entries.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Середня оцінка</dt>
            <dd className="mt-1 flex items-center gap-2 text-heading">
              {average == null ? '—' : (
                <>
                  <RaccoonIcon className="size-7 text-link" />
                  {average.toLocaleString('uk-UA', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / 5
                </>
              )}
            </dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <Select label="Оцінка" options={RATING_FILTERS} value={rating} onChange={setRating} className="[&>button]:w-full" />
          <Select label="Статус" options={STATUS_FILTERS} value={status} onChange={setStatus} className="[&>button]:w-full" />
          <span role="status" className="text-sm text-muted sm:ml-auto">Знайдено відгуків: {filtered.length}</span>
        </div>
      </Card>
      {savedId && !filtered.some((entry) => entry.id === savedId) && (
        <p role="status" className="text-sm text-green-fg">Зміни збережено. Відгук приховано поточними фільтрами.</p>
      )}
      {filtered.length === 0 && (
        <EmptyState compact title={entries.length ? 'За цими фільтрами відгуків немає' : 'Відгуків поки немає'} />
      )}
      {filtered.map((entry) => (
        <FeedbackCard key={entry.id} entry={entry}>
          <FeedbackEditor
            entry={entry}
            onStart={() => setSavedId(null)}
            saved={savedId === entry.id}
            onSaved={handleSaved}
            onReload={reload}
          />
          <DeleteFeedback entry={entry} onDeleted={(id) => setDeletedIds((current) => [...current, id])} />
        </FeedbackCard>
      ))}
    </div>
  )
}

/** Стара адреса /admin/feedback веде у вкладку розділу «Репорти». */
export default function FeedbackPage() {
  return <Navigate to="/admin?tab=feedback" replace />
}

/** Відгуки студентів (вкладка розділу «Репорти»). */
export function FeedbackPanel() {
  const { user } = useAuth()
  return (
    <div className="max-w-3xl">
      <p className="mb-4 text-sm text-muted">Відповідайте на відгуки, змінюйте їхній статус або видаляйте спам. Автор бачить відповідь і статус у розділі «Мої відгуки».</p>
      <FeedbackList key={user.id} />
    </div>
  )
}
