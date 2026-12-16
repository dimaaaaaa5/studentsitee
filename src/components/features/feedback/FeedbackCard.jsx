import { Avatar, Badge, Card } from '@/components/ui'
import { FEEDBACK_STATUSES } from '@/services/feedbackService'
import { RaccoonIcon } from './RaccoonIcon'

const dateTime = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long', timeStyle: 'short' })

function FeedbackTime({ date }) {
  return <time dateTime={date} className="text-xs text-muted">{dateTime.format(new Date(date))}</time>
}

export function FeedbackCard({ entry, children }) {
  const { author, date, rating, text, reply, repliedAt } = entry
  const status = FEEDBACK_STATUSES.find((option) => option.value === entry.status)

  return (
    <Card as="article" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {author ? (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={author} size="sm" />
            <div className="min-w-0">
              <h2 className="font-semibold wrap-anywhere">{author}</h2>
              <FeedbackTime date={date} />
            </div>
          </div>
        ) : <FeedbackTime date={date} />}
        <Badge tone={status?.tone} dot>{status?.label ?? 'Невідомий статус'}</Badge>
      </div>
      {rating == null ? (
        <p className="text-sm text-muted">Без оцінки</p>
      ) : (
        <div role="img" aria-label={`Оцінка ${rating} з 5`} className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((score) => (
            <RaccoonIcon key={score} className={score <= rating ? 'size-7 text-link' : 'size-7 text-subtle opacity-50'} />
          ))}
          <span className="ml-1 text-sm font-semibold">{rating} / 5</span>
        </div>
      )}
      <p className="leading-relaxed whitespace-pre-wrap wrap-anywhere">{text}</p>
      {reply && (
        <div className="rounded-control bg-surface-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-link">Відповідь адміністрації</p>
            {repliedAt && <FeedbackTime date={repliedAt} />}
          </div>
          <p className="mt-2 leading-relaxed whitespace-pre-wrap wrap-anywhere">{reply}</p>
        </div>
      )}
      {children}
    </Card>
  )
}
