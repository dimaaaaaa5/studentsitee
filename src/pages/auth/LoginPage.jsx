import { useState } from 'react'
import { Mail, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard } from '@/components/features/auth/AuthCard'
import { Button, Checkbox, Input, PasswordInput } from '@/components/ui'
import { DemoNotice } from '@/components/widgets/DemoNotice'
import { useAuth } from '@/hooks/useAuth'
import { DEMO_ACCOUNT, validateUniversityEmail } from '@/services/authService'

export default function LoginPage() {
  const { login, loginDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: location.state?.email ?? '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const notice = location.state?.message
  const redirectTo = location.state?.from?.pathname ?? '/'

  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    const emailError = validateUniversityEmail(values.email)
    if (emailError) found.email = emailError
    if (!values.password) found.password = 'Введіть пароль.'
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    try {
      await login(values)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setFormError(err.message)
      setLoading(false)
    }
  }

  const handleDemo = async () => {
    setLoading(true)
    await loginDemo()
    navigate(redirectTo, { replace: true })
  }

  return (
    <AuthCard>
      <h2 className="text-[1.75rem] font-extrabold">Вхід</h2>
      <p className="mt-2 text-white/70">Увійдіть за допомогою корпоративної пошти НУ «Львівська політехніка».</p>

      {notice && (
        <p role="status" className="mt-4 rounded-control border border-success/40 bg-success/10 px-4 py-3 text-sm text-success">
          {notice}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        <Input
          type="email"
          size="lg"
          placeholder="student@lpnu.ua"
          autoComplete="email"
          leftIcon={Mail}
          value={values.email}
          onChange={(e) => set('email')(e.target.value)}
          error={errors.email}
          aria-label="Корпоративна пошта"
        />
        <PasswordInput
          size="lg"
          placeholder="Пароль"
          autoComplete="current-password"
          value={values.password}
          onChange={(e) => set('password')(e.target.value)}
          error={errors.password}
          aria-label="Пароль"
        />
        <div className="flex items-center justify-between gap-3">
          <Checkbox label="Запам’ятати мене" checked={values.remember} onChange={set('remember')} className="[&_span]:text-white/80" />
          <Link to="/forgot-password" state={{ email: values.email }} className="text-sm font-semibold text-white hover:underline">
            Забули пароль?
          </Link>
        </div>
        {formError && (
          <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
            {formError}
          </p>
        )}
        <Button type="submit" size="lg" fullWidth loading={loading}>
          Увійти
        </Button>
        <Button variant="ghost" fullWidth leftIcon={UserRound} onClick={handleDemo} disabled={loading} className="text-white/70 hover:bg-white/5 hover:text-white">
          Увійти як демо-студент
        </Button>
      </form>

      <DemoNotice title="Локальна демоверсія" className="mt-5">
        Акаунти зберігаються лише в цьому браузері — це не захищена автентифікація. Демо-акаунт: {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
      </DemoNotice>

      <p className="mt-6 text-center text-white/70">
        Ще немає акаунта?{' '}
        <Link to="/register" className="font-bold text-white hover:underline">
          Зареєструватися
        </Link>
      </p>
    </AuthCard>
  )
}
