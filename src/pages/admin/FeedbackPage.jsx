import { useState } from 'react'
import { Reply } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { RaccoonIcon } from '@/components/features/feedback/RaccoonIcon'
import { PageHeader } from '@/components/layout'
import { Avatar, Badge, Button, Card, EmptyState, Select, Textarea } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { daysFromNow, formatDayMonth, formatTime } from '@/utils/date'

const STATUSES = [
  { value: 'new', label: 'Новий' },
  { value: 'read', label: 'Прочитаний' },
  { value: 'processed', label: 'Опрацьований' },
]
const STATUS_FILTERS = [{ value: 'all', label: 'Усі' }, ...STATUSES]
const SCORES = [1, 2, 3, 4, 5]
const RATING_FILTERS = [{ value: 'all', label: 'Усі' }, ...SCORES.map((value) => ({ value, label: String(value) }))]

const DEMO_FEEDBACK = [
  {
    id: 1, author: 'Софія Верес', rating: 4, status: 'new', date: daysFromNow(-1, '16:32'),
    text: 'Зручно шукати події за датою. Чи можна буде додавати їх до календаря на телефоні?',
  },
  {
    id: 2, author: 'Марко Яворенко', rating: 5, status: 'new', date: daysFromNow(-1, '10:15'),
    text: 'Завдяки студ-дошці знайшов команду для турніру з волейболу. Дякую!',
  },
  {
    id: 3, author: 'Олена Світлична', rating: 3, status: 'read', date: daysFromNow(-2, '18:04'),
    text: 'Хотілося б зберігати оголошення, щоб потім швидко знаходити дедлайни.',
  },
  {
    id: 4, author: 'Назар Липовий', rating: 2, status: 'read', date: daysFromNow(-3, '12:47'),
    text: 'На телефоні мені складно знайти матеріали своєї групи. Допоміг би фільтр за групою.',
  },
  {
    id: 5, author: 'Марта Зоряна', rating: 5, status: 'processed', date: daysFromNow(-4, '20:06'),
    text: 'Подобається темна тема. Увечері стало значно зручніше читати оголошення.',
  },
  {
    id: 6, author: 'Андрій Берест', rating: 1, status: 'processed', date: daysFromNow(-5, '09:21'),
    text: 'Після повернення зі сторінки проєкту доводиться знову гортати весь список.',
  },
]

const average = (DEMO_FEEDBACK.reduce((sum, entry) => sum + entry.rating, 0) / DEMO_FEEDBACK.length)
  .toLocaleString('uk-UA', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

function FeedbackCard({ entry, onUpdate }) {
  const { author, date, rating, status, text, draft = '', reply } = entry

  return (
    <Card as="article" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={author} size="sm" />
          <div>
            <h2 className="font-semibold">{author}</h2>
            <time dateTime={date} className="text-xs text-muted">{formatDayMonth(date)}, {formatTime(date)}</time>
          </div>
        </div>
        <Select
          label="Статус"
          size="sm"
          align="end"
          className="w-full sm:w-auto [&>button]:w-full"
          options={STATUSES}
          value={status}
          onChange={(value) => onUpdate({ status: value })}
        />
      </div>
      <div role="img" aria-label={`Оцінка ${rating} з 5`} className="flex items-center gap-1">
        {SCORES.map((score) => (
          <RaccoonIcon key={score} className={score <= rating ? 'size-7 text-link' : 'size-7 text-subtle opacity-50'} />
        ))}
        <span className="ml-1 text-sm font-semibold">{rating} / 5</span>
      </div>
      <p className="leading-relaxed">{text}</p>
      {reply ? (
        <div role="status" className="rounded-control bg-surface-2 p-4">
          <p className="text-sm font-semibold text-link">Попередній перегляд відповіді</p>
          <p className="my-2 whitespace-pre-wrap wrap-anywhere">{reply}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-meta text-muted">Відповідь не надіслано автору.</span>
            <Button variant="secondary" size="sm" onClick={() => onUpdate({ draft: reply, reply: '' })}>Редагувати</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 border-t border-line pt-4">
          <Textarea
            aria-label={`Відповідь на відгук — ${author}`}
            placeholder="Напишіть відповідь…"
            rows={2}
            value={draft}
            onChange={(event) => onUpdate({ draft: event.target.value })}
          />
          <Button
            className="sm:self-end"
            size="sm"
            leftIcon={Reply}
            disabled={!draft.trim()}
            onClick={() => onUpdate({ reply: draft.trim(), draft: '' })}
          >
            Відповісти
          </Button>
        </div>
      )}
    </Card>
  )
}

export default function FeedbackPage() {
  const { user } = useAuth()
  const [entries, setEntries] = useState(DEMO_FEEDBACK)
  const [rating, setRating] = useState('all')
  const [status, setStatus] = useState('all')

  if (!user.isStaff) return <Navigate to="/" replace />

  const filtered = entries.filter((entry) =>
    (rating === 'all' || entry.rating === rating) && (status === 'all' || entry.status === status),
  )

  function updateEntry(id, changes) {
    setEntries((current) => current.map((entry) => entry.id === id ? { ...entry, ...changes } : entry))
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Відгуки спільноти"
        description="Усі імена й відгуки вигадані. Відповіді не надсилаються. Після виходу зі сторінки зміни зникнуть."
        actions={<Badge tone="violet">Демоверсія</Badge>}
      />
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
                <RaccoonIcon className="size-7 text-link" /> {average} / 5
              </dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Select label="Оцінка" options={RATING_FILTERS} value={rating} onChange={setRating} className="[&>button]:w-full" />
            <Select label="Статус" options={STATUS_FILTERS} value={status} onChange={setStatus} className="[&>button]:w-full" />
            <span role="status" className="text-sm text-muted sm:ml-auto">Знайдено відгуків: {filtered.length}</span>
          </div>
        </Card>
        {filtered.length === 0 && (
          <EmptyState compact title="За цими фільтрами відгуків немає" description="Змініть оцінку або статус." />
        )}
        {filtered.map((entry) => (
          <FeedbackCard key={entry.id} entry={entry} onUpdate={(changes) => updateEntry(entry.id, changes)} />
        ))}
      </div>
    </div>
  )
}
