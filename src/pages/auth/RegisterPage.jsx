import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard } from '@/components/features/auth/AuthCard'
import { CodeStep } from '@/components/features/auth/CodeStep'
import { PasswordRules } from '@/components/features/auth/PasswordRules'
import { Button, Checkbox, Input, PasswordInput, Stepper } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { isPasswordValid, validateUniversityEmail } from '@/services/authService'

const STEPS = ['Пошта', 'Код', 'Пароль']

function EmailStep({ initialEmail, onDone }) {
  const { requestCode } = useAuth()
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const v = validateUniversityEmail(email)
    if (v) return setError(v)
    setLoading(true)
    try {
      const { demoCode } = await requestCode({ email, purpose: 'register' })
      onDone(email.trim().toLowerCase(), demoCode)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="text-white/75">
        Введіть вашу корпоративну пошту НУ «Львівська політехніка». На неї буде надіслано код підтвердження.
      </p>
      <Input
        type="email"
        size="lg"
        placeholder="student@lpnu.ua"
        autoComplete="email"
        leftIcon={Mail}
        value={email}
        onChange={(e) => (setEmail(e.target.value), setError(''))}
        error={error}
        aria-label="Корпоративна пошта"
        autoFocus
      />
      <Button type="submit" size="lg" fullWidth loading={loading}>
        Надіслати код
      </Button>
    </form>
  )
}

function DetailsStep({ email }) {
  const { completeRegistration } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ firstName: '', lastName: '', password: '', confirm: '', agree: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (values.firstName.trim().length < 2) found.firstName = 'Вкажіть ім’я.'
    if (values.lastName.trim().length < 2) found.lastName = 'Вкажіть прізвище.'
    if (!isPasswordValid(values.password)) found.password = 'Пароль не відповідає вимогам.'
    if (values.confirm !== values.password) found.confirm = 'Паролі не збігаються.'
    if (!values.agree) found.agree = 'Потрібна згода з правилами спільноти.'
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    try {
      await completeRegistration({ email, ...values })
      navigate('/profile/edit?welcome=1', { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="text-white/75">
        Пошту <strong className="text-white">{email}</strong> підтверджено. Залишилось кілька деталей.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input placeholder="Ім’я" aria-label="Ім’я" autoComplete="given-name" value={values.firstName} onChange={(e) => set('firstName')(e.target.value)} error={errors.firstName} maxLength={40} autoFocus />
        <Input placeholder="Прізвище" aria-label="Прізвище" autoComplete="family-name" value={values.lastName} onChange={(e) => set('lastName')(e.target.value)} error={errors.lastName} maxLength={40} />
      </div>
      <PasswordInput placeholder="Пароль" aria-label="Пароль" autoComplete="new-password" value={values.password} onChange={(e) => set('password')(e.target.value)} error={errors.password} />
      <PasswordRules password={values.password} />
      <PasswordInput placeholder="Повторіть пароль" aria-label="Повторіть пароль" autoComplete="new-password" value={values.confirm} onChange={(e) => set('confirm')(e.target.value)} error={errors.confirm} />
      <div>
        <Checkbox label="Погоджуюся з правилами спільноти LP Community" checked={values.agree} onChange={set('agree')} className="[&_span]:text-white/85" />
        {errors.agree && (
          <p role="alert" className="mt-1 text-meta text-danger-fg">
            {errors.agree}
          </p>
        )}
      </div>
      {errors.form && (
        <p role="alert" className="text-sm text-danger-fg">
          {errors.form}
        </p>
      )}
      <Button type="submit" size="lg" fullWidth loading={loading}>
        Створити акаунт
      </Button>
    </form>
  )
}

/** 3-step registration from slide 1: e-mail → code → password. */
export default function RegisterPage() {
  const { requestCode, verifyCode } = useAuth()
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')
  const [demoCode, setDemoCode] = useState(null)

  return (
    <AuthCard>
      <Stepper steps={STEPS} current={step} />
      <h2 className="mt-6 mb-3 text-[1.75rem] font-extrabold">Реєстрація</h2>

      {step === 0 && (
        <EmailStep
          initialEmail={email}
          onDone={(e, code) => {
            setEmail(e)
            setDemoCode(code)
            setStep(1)
          }}
        />
      )}
      {step === 1 && (
        <CodeStep
          email={email}
          demoCode={demoCode}
          onVerify={async (code) => {
            await verifyCode({ email, purpose: 'register', code })
            setStep(2)
          }}
          onResend={async () => setDemoCode((await requestCode({ email, purpose: 'register' })).demoCode)}
          onBack={() => setStep(0)}
        />
      )}
      {step === 2 && <DetailsStep email={email} />}

      <p className="mt-6 text-center text-white/70">
        Вже є акаунт?{' '}
        <Link to="/login" className="font-bold text-white hover:underline">
          Увійти
        </Link>
      </p>
    </AuthCard>
  )
}
