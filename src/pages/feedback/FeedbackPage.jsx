import { useState } from 'react'
import { CheckCircle2, Send } from 'lucide-react'
import { RaccoonRating } from '@/components/features/feedback/RaccoonRating'
import { PageHeader } from '@/components/layout'
import { Button, Card, Textarea } from '@/components/ui'

const MIN = 10
const MAX = 1000

export default function FeedbackPage() {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const valid = rating >= 1 && rating <= 5 && comment.trim().length >= MIN && comment.length <= MAX

  function handleSubmit(event) {
    event.preventDefault()
    if (!valid) return
    setSent(true)
    setRating(0)
    setComment('')
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Відгуки та пропозиції" description="Допоможи зробити LP Community кращим" />
      {sent ? (
        <Card className="flex flex-col items-center gap-4 py-10 text-center">
          <div role="status">
            <CheckCircle2 className="mx-auto mb-3 size-10 text-success" aria-hidden />
            <h2 className="text-heading">Дякуємо за відгук!</h2>
            <p className="mt-1 text-muted">Це демоверсія. Відгук не збережено в базі даних.</p>
          </div>
          <Button variant="ghost" onClick={() => setSent(false)}>Залишити ще один відгук</Button>
        </Card>
      ) : (
        <Card as="form" onSubmit={handleSubmit} className="flex flex-col gap-6 sm:p-8">
          <RaccoonRating value={rating} onChange={setRating} />
          <Textarea
            label="Коментар"
            placeholder="Що тобі сподобалося? Що варто покращити?"
            rows={5}
            required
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
          <Button type="submit" leftIcon={Send} disabled={!valid} className="sm:self-end">
            Надіслати відгук
          </Button>
        </Card>
      )}
    </div>
  )
}
