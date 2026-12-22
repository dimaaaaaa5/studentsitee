import { useCallback, useEffect, useState } from 'react'
import { EyeOff } from 'lucide-react'
import { Button, Modal, Textarea } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { askAnonymousQuestion, getAnonymousQuestions, getIsStarosta } from '@/services/anonymousService'
import { formatDayMonth } from '@/utils/date'

const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString()

export function AnonymousQuestions({ conversationId }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [isStarosta, setIsStarosta] = useState(false)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    getAnonymousQuestions(conversationId).then(setItems).catch(() => {})
  }, [conversationId])

  useEffect(() => {
    load()
    if (user?.id) getIsStarosta(user.id).then(setIsStarosta).catch(() => {})
  }, [load, user?.id])

  const sentToday = items.some((q) => isToday(q.created_at))
  const canAsk = isStarosta && !sentToday
  const hint = !isStarosta ? 'Лише для старости групи.' : sentToday ? 'Сьогодні вже надіслано. Наступне можна завтра.' : 'Ваше ім’я не буде показано.'

  const submit = async (e) => {
    e.preventDefault()
    if (text.trim().length < 5) return setError('Напишіть хоча б 5 символів.')
    setSaving(true)
    setError('')
    try {
      await askAnonymousQuestion(conversationId, text)
      setText('')
      setOpen(false)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="flex flex-col gap-2 border-t border-line p-3">
      <h3 className="text-sm font-medium">Анонімні запитання · {items.length}</h3>
      <Button leftIcon={EyeOff} size="sm" variant="secondary" disabled={!canAsk} onClick={() => setOpen(true)}>
        Задати повідомлення
      </Button>
      <p className="text-xs text-muted">{hint}</p>
      <ul className="flex flex-col gap-2">
        {items.map((q) => (
          <li key={q.id} className="rounded-lg bg-surface-2 p-2 text-sm">
            <p className="whitespace-pre-wrap break-words">{q.text}</p>
            <p className="mt-1 text-xs text-muted">{formatDayMonth(q.created_at)}</p>
          </li>
        ))}
      </ul>
      {open && (
        <Modal open onClose={() => setOpen(false)} title="Анонімне запитання" description="Ліміт — одне на день для групи.">
          <form onSubmit={submit} noValidate className="flex flex-col gap-4">
            <Textarea label="Текст" rows={5} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
            {error && (
              <p role="alert" className="text-sm text-danger-fg">
                {error}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
                Скасувати
              </Button>
              <Button type="submit" leftIcon={EyeOff} loading={saving}>
                Надіслати
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  )
}
