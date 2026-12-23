import { useCallback, useEffect, useState } from 'react'
import { EyeOff } from 'lucide-react'
import { Button, Modal, Textarea } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { askAnonymousQuestion, getAnonymousQuestions, getGroupStarosta, setGroupStarosta } from '@/services/anonymousService'
import { formatDayMonth } from '@/utils/date'

const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString()

/** members: [{ id, fullName }] — усі учасники групи, canManage: автор групи чи адміністрація. */
export function AnonymousQuestions({ conversationId, members = [], canManage = false }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [starostaId, setStarostaId] = useState(null)
  const [choosing, setChoosing] = useState(false)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    getAnonymousQuestions(conversationId).then(setItems).catch(() => {})
  }, [conversationId])

  useEffect(() => {
    load()
    getGroupStarosta(conversationId).then(setStarostaId).catch(() => {})
  }, [load, conversationId])

  const isStarosta = Boolean(user?.id) && starostaId === user.id
  const starostaName = starostaId === user?.id ? 'Ви' : members.find((m) => m.id === starostaId)?.fullName

  const chooseStarosta = async (id) => {
    setError('')
    try {
      await setGroupStarosta(conversationId, id)
      setStarostaId(id)
      setChoosing(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const sentToday = items.some((q) => isToday(q.created_at))
  const canAsk = isStarosta && !sentToday
  const hint = !isStarosta ? (starostaId ? 'Лише для старости групи.' : 'Старосту ще не обрано.') : sentToday ? 'Сьогодні вже надіслано. Наступне можна завтра.' : 'Ваше ім’я не буде показано.'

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
      <p className="text-xs text-muted">
        Староста: <span className="font-medium">{starostaName ?? 'не обрано'}</span>
        {canManage && (
          <button type="button" className="ml-2 text-primary hover:underline" onClick={() => setChoosing((v) => !v)}>
            {choosing ? 'Закрити' : 'Обрати'}
          </button>
        )}
      </p>
      {choosing && (
        <ul className="flex flex-col gap-1 rounded-lg border border-line p-2">
          {[{ id: user.id, fullName: 'Ви' }, ...members].map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => chooseStarosta(m.id)}
                className="flex w-full items-center justify-between rounded-md p-1.5 text-left text-sm hover:bg-surface-2"
              >
                <span className="truncate">{m.fullName}</span>
                {m.id === starostaId && <span className="text-xs text-muted">✓</span>}
              </button>
            </li>
          ))}
          {starostaId && (
            <li>
              <button type="button" onClick={() => chooseStarosta(null)} className="w-full rounded-md p-1.5 text-left text-sm text-danger-fg hover:bg-surface-2">
                Зняти старосту
              </button>
            </li>
          )}
        </ul>
      )}
      {!open && error && (
        <p role="alert" className="text-xs text-danger-fg">
          {error}
        </p>
      )}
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
