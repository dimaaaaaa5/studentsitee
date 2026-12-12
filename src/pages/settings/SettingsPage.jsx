import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { PageHeader } from '@/components/layout'
import { PasswordRules } from '@/components/features/auth/PasswordRules'
import { Button, Card, PasswordInput } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { isPasswordValid } from '@/services/authService'

function Section({ title, description, children }) {
  return (
    <Card as="section" aria-label={title} className="p-6 sm:p-8">
      <h2 className="text-heading">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  )
}

function ChangePasswordForm() {
  const { changePassword } = useAuth()
  const [v, setV] = useState({ current: '', next: '', confirm: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => {
    setV((s) => ({ ...s, [k]: e.target.value }))
    setError('')
    setDone(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!v.current) return setError('Введіть поточний пароль.')
    if (!isPasswordValid(v.next)) return setError('Новий пароль не відповідає вимогам.')
    if (v.next !== v.confirm) return setError('Паролі не збігаються.')
    setSaving(true)
    try {
      await changePassword({ currentPassword: v.current, newPassword: v.next })
      setV({ current: '', next: '', confirm: '' })
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex max-w-md flex-col gap-4">
      <PasswordInput label="Поточний пароль" autoComplete="current-password" value={v.current} onChange={set('current')} />
      <PasswordInput label="Новий пароль" autoComplete="new-password" value={v.next} onChange={set('next')} />
      <div className="[&_li]:text-muted [&_li.text-success]:text-success">
        <PasswordRules password={v.next} />
      </div>
      <PasswordInput label="Повторіть новий пароль" autoComplete="new-password" value={v.confirm} onChange={set('confirm')} />
      {error && (
        <p role="alert" className="text-sm text-danger-fg">
          {error}
        </p>
      )}
      {done && (
        <p role="status" className="text-sm text-success">
          Пароль змінено.
        </p>
      )}
      <Button type="submit" leftIcon={KeyRound} loading={saving} className="self-start">
        Змінити пароль
      </Button>
    </form>
  )
}

export default function SettingsPage() {
  const { user } = useAuth()

  return (
    <>
      <PageHeader title="Налаштування" description={`Обліковий запис ${user.email}`} />
      <div className="flex max-w-3xl flex-col gap-5">
        <Section title="Пароль" description="Змініть пароль до свого облікового запису.">
          <ChangePasswordForm />
        </Section>
      </div>
    </>
  )
}
