import { useState } from 'react'
import { KeyRound, LogOut, Moon, PanelLeftClose, Sun, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/layout'
import { PasswordRules } from '@/components/features/auth/PasswordRules'
import { Button, Card, Checkbox, ConfirmDialog, PasswordInput, RadioGroup } from '@/components/ui'
import { DemoNotice } from '@/components/widgets/DemoNotice'
import { useAuth } from '@/hooks/useAuth'
import { useTheme } from '@/hooks/useTheme'
import { useUI } from '@/hooks/useUI'
import { isPasswordValid } from '@/services/authService'
import { cn } from '@/utils/cn'

function Section({ title, description, children }) {
  return (
    <Card as="section" aria-label={title} className="p-6 sm:p-8">
      <h2 className="text-heading">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  )
}

function ThemeChoice() {
  const { theme, setTheme } = useTheme()
  const options = [
    { value: 'dark', label: 'Темна', icon: Moon },
    { value: 'light', label: 'Світла', icon: Sun },
  ]
  return (
    <RadioGroup
      label="Тема"
      value={theme}
      onChange={setTheme}
      options={options}
      className="grid max-w-md grid-cols-2 gap-3"
      renderOption={({ label, icon: Icon }, checked) => (
        <span
          className={cn(
            'flex items-center gap-3 rounded-control border p-4 font-medium transition-colors',
            checked ? 'border-primary bg-primary/10' : 'border-line hover:border-line-strong',
          )}
        >
          <Icon className="size-5 text-link" aria-hidden />
          {label}
        </span>
      )}
    />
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
  const { user, logout, clearAccountData } = useAuth()
  const { isSidebarCollapsed, setSidebarCollapsed } = useUI()
  const navigate = useNavigate()
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <>
      <PageHeader title="Налаштування" description={`Обліковий запис ${user.email}`} />
      <div className="flex max-w-3xl flex-col gap-5">
        <Section title="Вигляд">
          <ThemeChoice />
          {/* The sidebar can only be collapsed on large screens */}
          <div className="hidden lg:block">
            <Checkbox
              className="mt-5"
              label="Згорнута бічна панель"
              description="На великих екранах показувати лише іконки меню."
              checked={isSidebarCollapsed}
              onChange={setSidebarCollapsed}
            />
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
              <PanelLeftClose className="size-3.5" aria-hidden />
              Також можна згорнути кнопкою внизу меню.
            </p>
          </div>
        </Section>

        <Section title="Пароль" description="Змініть пароль до свого облікового запису.">
          <ChangePasswordForm />
        </Section>

        <Section title="Дані та сесія">
          <DemoNotice className="mb-5">Усі дані цієї демоверсії зберігаються лише в цьому браузері. Сервера ще немає.</DemoNotice>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" leftIcon={Trash2} onClick={() => setConfirmClear(true)}>
              Очистити мої локальні дані
            </Button>
            <Button
              variant="ghost"
              leftIcon={LogOut}
              onClick={async () => {
                await logout()
                navigate('/login', { replace: true })
              }}
            >
              Вийти з акаунта
            </Button>
          </div>
        </Section>
      </div>
      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          clearAccountData()
          // Reload so every in-memory store re-reads the now empty storage.
          window.location.assign('/')
        }}
        title="Очистити локальні дані?"
        description="Буде видалено ваші підписки, вподобання, збережені матеріали, повідомлення та анонімні розмови в цьому браузері. Акаунт і профіль залишаться."
        confirmLabel="Очистити"
      />
    </>
  )
}
