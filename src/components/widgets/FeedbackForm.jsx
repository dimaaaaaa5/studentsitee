import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button, Card, Textarea } from '@/components/ui'
import { submitFeedback } from '@/services/feedbackService'

const MIN = 10
const MAX = 1000

/** "Відгуки та ідеї" (slide 2): validated textarea → mock submission → thank-you state. */
export function FeedbackForm() {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (text.trim().length < MIN) {
      setError(`Опишіть ідею детальніше (щонайменше ${MIN} символів).`)
      return
    }
    setError('')
    setStatus('sending')
    await submitFeedback(text.trim())
    setText('')
    setStatus('sent')
  }

  return (
    <Card as="section" aria-label="Відгуки та ідеї" className="p-5">
      <h2 className="mb-3 text-heading">Відгуки та ідеї</h2>
      {status === 'sent' ? (
        <div className="flex flex-col items-center gap-2 py-3 text-center animate-fade-up" role="status">
          <CheckCircle2 className="size-9 text-success" aria-hidden />
          <p className="font-semibold">Дякуємо за ідею!</p>
          <p className="text-sm text-muted">Ми розглянемо її найближчим часом.</p>
          <Button variant="ghost" size="sm" onClick={() => setStatus('idle')} className="mt-1">
            Надіслати ще одну
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
          <Textarea
            aria-label="Ваша ідея"
            placeholder="Напишіть вашу ідею…"
            rows={4}
            resizable={false}
            maxLength={MAX}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (error) setError('')
            }}
            error={error}
            hint={text.length > MAX * 0.8 ? `${text.length}/${MAX}` : undefined}
          />
          <Button type="submit" fullWidth loading={status === 'sending'}>
            Надіслати
          </Button>
        </form>
      )}
    </Card>
  )
}
