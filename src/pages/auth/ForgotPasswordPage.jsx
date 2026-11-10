import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard } from '@/components/features/auth/AuthCard'
import { CodeStep } from '@/components/features/auth/CodeStep'
import { PasswordRules } from '@/components/features/auth/PasswordRules'
import { Button, Input, PasswordInput, Stepper } from '@/components/ui'
import { DemoNotice } from '@/components/widgets/DemoNotice'
import { useAuth } from '@/hooks/useAuth'
import { isPasswordValid, validateUniversityEmail } from '@/services/authService'

const STEPS = ['Пошта', 'Код', 'Новий пароль']

/** Password recovery: e-mail → code → new password. */
export default function ForgotPasswordPage() {
  const { requestCode, verifyCode, resetPassword } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState(location.state?.email ?? '')
  const [demoCode, setDemoCode] = useState(null)
  const [noAccount, setNoAccount] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [pw, setPw] = useState({ password: '', confirm: '' })

  const sendCode = async (e) => {
    e.preventDefault()
    const v = validateUniversityEmail(email)
    if (v) return setError(v)
    setLoading(true)
    setError('')
    const { demoCode: code } = await requestCode({ email, purpose: 'reset' })
    setLoading(false)
    if (!code) {
      setNoAccount(true)
      return
    }
    setNoAccount(false)
    setDemoCode(code)
    setStep(1)
  }

  const savePassword = async (e) => {
    e.preventDefault()
    if (!isPasswordValid(pw.password)) return setError('Пароль не відповідає вимогам.')
    if (pw.password !== pw.confirm) return setError('Паролі не збігаються.')
    setLoading(true)
    try {
      await resetPassword({ email, password: pw.password })
      navigate('/login', { replace: true, state: { email, message: 'Пароль змінено. Увійдіть з новим паролем.' } })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <AuthCard>
      <Stepper steps={STEPS} current={step} />
      <h2 className="mt-6 mb-3 text-[1.75rem] font-extrabold">Відновлення пароля</h2>

      {step === 0 && (
        <form onSubmit={sendCode} noValidate className="flex flex-col gap-4">
          <p className="text-white/75">Вкажіть пошту, з якою ви реєструвалися. Ми надішлемо код для встановлення нового пароля.</p>
          <Input type="email" size="lg" placeholder="student@lpnu.ua" leftIcon={Mail} value={email} onChange={(e) => (setEmail(e.target.value), setError(''), setNoAccount(false))} error={error} aria-label="Корпоративна пошта" autoFocus />
          {noAccount && (
            <DemoNotice title="Акаунт не знайдено в цьому браузері">
              У демоверсії акаунти зберігаються локально. Перевірте пошту або{' '}
              <Link to="/register" className="font-semibold underline">
                зареєструйтеся
              </Link>
              .
            </DemoNotice>
          )}
          <Button type="submit" size="lg" fullWidth loading={loading}>
            Надіслати код
          </Button>
        </form>
      )}

      {step === 1 && (
        <CodeStep
          email={email}
          demoCode={demoCode}
          onVerify={async (code) => {
            await verifyCode({ email, purpose: 'reset', code })
            setStep(2)
          }}
          onResend={async () => setDemoCode((await requestCode({ email, purpose: 'reset' })).demoCode)}
          onBack={() => setStep(0)}
        />
      )}

      {step === 2 && (
        <form onSubmit={savePassword} noValidate className="flex flex-col gap-4">
          <PasswordInput placeholder="Новий пароль" aria-label="Новий пароль" autoComplete="new-password" value={pw.password} onChange={(e) => (setPw((p) => ({ ...p, password: e.target.value })), setError(''))} autoFocus />
          <PasswordRules password={pw.password} />
          <PasswordInput placeholder="Повторіть пароль" aria-label="Повторіть пароль" autoComplete="new-password" value={pw.confirm} onChange={(e) => (setPw((p) => ({ ...p, confirm: e.target.value })), setError(''))} />
          {error && (
            <p role="alert" className="text-sm text-danger-fg">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" fullWidth loading={loading}>
            Зберегти пароль
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-white/70">
        Згадали пароль?{' '}
        <Link to="/login" className="font-bold text-white hover:underline">
          Увійти
        </Link>
      </p>
    </AuthCard>
  )
}
