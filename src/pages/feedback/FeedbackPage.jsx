import { useRef, useState } from 'react'
import { CheckCircle2, RefreshCw, Send } from 'lucide-react'
import { FeedbackCard } from '@/components/features/feedback/FeedbackCard'
import { RaccoonRating } from '@/components/features/feedback/RaccoonRating'
import { PageHeader } from '@/components/layout'
import { Button, Card, EmptyState, Skeleton, Textarea } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useAuth } from '@/hooks/useAuth'
import { getMyFeedback, isValidRatedFeedback, submitRatedFeedback } from '@/services/feedbackService'

const MIN = 10
const MAX = 1000

function MyFeedback({ userId, version, refresh }) {
  const { data, loading, error } = useAsync(() => getMyFeedback(userId), `${userId}:${version}`)

  return (
    <section aria-labelledby="my-feedback" className="mt-8 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="my-feedback" className="text-heading">Мої відгуки</h2>
        <Button variant="ghost" size="sm" leftIcon={RefreshCw} disabled={loading} onClick={refresh}>
          {loading ? 'Завантаження…' : 'Оновити'}
        </Button>
      </div>
      {loading ? (
        <Skeleton className="h-40 rounded-card" />
      ) : error ? (
        <Card role="alert">
          <p className="mb-3 text-danger-fg">Не вдалося завантажити твої відгуки.</p>
          <Button variant="secondary" onClick={refresh}>Спробувати ще раз</Button>
        </Card>
      ) : data.length === 0 ? (
        <EmptyState compact title="Тут з’являться твої відгуки" description="Залиш відгук, щоб стежити за його статусом і відповіддю адміністрації." />
      ) : (
        data.map((entry) => <FeedbackCard key={entry.id} entry={entry} />)
      )}
    </section>
  )
}

export default function FeedbackPage() {
  const { user } = useAuth()
  const [version, setVersion] = useState(0)
  const refresh = () => setVersion((current) => current + 1)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(false)
  const valid = isValidRatedFeedback(rating, comment)

  async function handleSubmit(event) {
    event.preventDefault()
    if (!valid || pending.current) return
    pending.current = true
    setSending(true)
    setError('')
    try {
      await submitRatedFeedback({ rating, text: comment })
      setSent(true)
      setRating(0)
      setComment('')
      refresh()
    } catch (err) {
      // Причини від бази (ліміт, повтор) показуємо як є, інакше — загальне повідомлення.
      const fromDatabase = err?.cause && /Забагато|вже надсилали/.test(err.message)
      setError(fromDatabase ? err.message : 'Не вдалося підтвердити надсилання відгуку. Перевір з’єднання та спробуй ще раз.')
    } finally {
      pending.current = false
      setSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Відгуки та пропозиції" description="Допоможи зробити LP Community кращим" />
      {sent ? (
        <Card className="flex flex-col items-center gap-4 py-10 text-center">
          <div role="status">
            <CheckCircle2 className="mx-auto mb-3 size-10 text-success" aria-hidden />
            <h2 className="text-heading">Дякуємо за відгук!</h2>
            <p className="mt-1 text-muted">Твій відгук успішно надіслано.</p>
          </div>
          <Button variant="ghost" onClick={() => setSent(false)}>Залишити ще один відгук</Button>
        </Card>
      ) : (
        <Card as="form" onSubmit={handleSubmit} className="flex flex-col gap-6 sm:p-8">
          <fieldset disabled={sending} className="min-w-0">
            <RaccoonRating value={rating} onChange={setRating} />
          </fieldset>
          <Textarea
            label="Коментар"
            placeholder="Що тобі сподобалося? Що варто покращити?"
            rows={5}
            required
            disabled={sending}
            minLength={MIN}
            maxLength={MAX}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            hint={
              <span className="flex flex-wrap justify-between gap-1">
                <span>Щонайменше {MIN} символів</span>
                <span className="tabular-nums">{comment.length} / {MAX}</span>
              </span>
            }
          />
          <p className="text-sm text-muted">Відгук не анонімний. Адміністратори й модератори бачитимуть твоє ім’я.</p>
          {error && <p role="alert" className="text-sm text-danger-fg">{error}</p>}
          <Button type="submit" leftIcon={Send} loading={sending} disabled={!valid} className="sm:self-end">
            {sending ? 'Надсилання…' : 'Надіслати відгук'}
          </Button>
        </Card>
      )}
      <MyFeedback userId={user.id} version={version} refresh={refresh} />
    </div>
  )
}
