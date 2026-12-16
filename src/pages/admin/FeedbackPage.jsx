import { useState } from 'react'
import { Reply } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { RaccoonIcon } from '@/components/features/feedback/RaccoonIcon'
import { PageHeader } from '@/components/layout'
import { Avatar, Badge, Button, Card, EmptyState, Select, Skeleton } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { getFeedback } from '@/services/feedbackService'

const SCORES = [1, 2, 3, 4, 5]
const RATING_FILTERS = [
  { value: 'all', label: 'Усі' },
  ...SCORES.map((value) => ({ value, label: String(value) })),
  { value: 'unrated', label: 'Без оцінки' },
]
const dateTime = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeStyle: 'short' })

function FeedbackCard({ entry }) {
  const { author, date, rating, text } = entry

  return (
    <Card as="article" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={author} size="sm" />
          <div className="min-w-0">
            <h2 className="font-semibold wrap-anywhere">{author}</h2>
            <time dateTime={date} className="text-xs text-muted">{dateTime.format(new Date(date))}</time>
          </div>
        </div>
        <Badge variant="outline">Статус недоступний</Badge>
      </div>
      {rating == null ? (
        <p className="text-sm text-muted">Без оцінки</p>
      ) : (
        <div role="img" aria-label={`Оцінка ${rating} з 5`} className="flex items-center gap-1">
          {SCORES.map((score) => (
            <RaccoonIcon key={score} className={score <= rating ? 'size-7 text-link' : 'size-7 text-subtle opacity-50'} />
          ))}
          <span className="ml-1 text-sm font-semibold">{rating} / 5</span>
        </div>
      )}
      <p className="leading-relaxed whitespace-pre-wrap wrap-anywhere">{text}</p>
      <Button className="sm:self-end" size="sm" leftIcon={Reply} disabled>Відповісти</Button>
    </Card>
  )
}

function FeedbackList() {
  const [rating, setRating] = useState('all')
  const [version, setVersion] = useState(0)
  const { data: entries, loading, error } = useAsync(getFeedback, version)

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
        <Button variant="secondary" onClick={() => setVersion((current) => current + 1)}>Спробувати ще раз</Button>
      </Card>
    )
  }

  const rated = entries.filter((entry) => entry.rating != null)
  const average = rated.length ? rated.reduce((sum, entry) => sum + entry.rating, 0) / rated.length : null
  const filtered = entries.filter((entry) =>
    rating === 'all' || (rating === 'unrated' ? entry.rating == null : entry.rating === rating),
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
          <span role="status" className="text-sm text-muted sm:ml-auto">Знайдено відгуків: {filtered.length}</span>
        </div>
      </Card>
      {filtered.length === 0 && (
        <EmptyState compact title={entries.length ? 'За цією оцінкою відгуків немає' : 'Відгуків поки немає'} />
      )}
      {filtered.map((entry) => <FeedbackCard key={entry.id} entry={entry} />)}
    </div>
  )
}

export default function FeedbackPage() {
  const { user } = useAuth()
  if (!user.isStaff) return <Navigate to="/" replace />

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Відгуки спільноти"
        description="Відповіді та зміна статусів поки недоступні. Їх можна буде використовувати після оновлення бази даних."
      />
      <FeedbackList />
    </div>
  )
}
