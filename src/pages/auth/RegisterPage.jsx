import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard } from '@/components/features/auth/AuthCard'
import { AccountTypePicker } from '@/components/features/profile/AccountTypePicker'
import { CodeStep } from '@/components/features/auth/CodeStep'
import { PasswordRules } from '@/components/features/auth/PasswordRules'
import { Button, Checkbox, Field, Input, PasswordInput, Select, Stepper } from '@/components/ui'
import { departmentOptions, getDepartmentName, getInstitute, instituteOptions, studyFromEmail } from '@/constants/university'
import { useAuth } from '@/hooks/useAuth'
import { isPasswordValid, validateUniversityEmail } from '@/services/authService'
import { nameFromEmail } from '@/utils/names'

const STEPS = ['Пошта', 'Код', 'Дані та пароль']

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
      await requestCode({ email, purpose: 'register' })
      onDone(email.trim().toLowerCase())
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="text-white/75">
        Введіть вашу корпоративну пошту @lpnu.ua. На неї буде надіслано код підтвердження.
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
  const detectedStudy = studyFromEmail(email)

  // Ім'я, прізвище, інститут, кафедру та курс підставляємо з корпоративної пошти — студент може виправити.
  const [values, setValues] = useState(() => ({
    ...nameFromEmail(email),
    institute: detectedStudy.institute || '',
    department: detectedStudy.department || '',
    accountType: 'student',
    group: '',
    password: '',
    confirm: '',
    agree: false,
  }))
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (key) => (value) => {
    setValues((v) => ({
      ...v,
      [key]: value,
      ...(key === 'institute' ? { department: '' } : {}),
    }))
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }))
  }

  const detectedInst = getInstitute(detectedStudy.institute)
  const detectedDept = getDepartmentName(detectedStudy.institute, detectedStudy.department)

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (values.firstName.trim().length < 2) found.firstName = 'Вкажіть ім’я.'
    if (values.lastName.trim().length < 2) found.lastName = 'Вкажіть прізвище.'
    if (!values.institute) found.institute = 'Оберіть ваш інститут.'
    if (values.accountType === 'student' && values.group.trim().length < 2) found.group = 'Вкажіть вашу групу (наприклад, ІР-14).'
    if (!isPasswordValid(values.password)) found.password = 'Пароль не відповідає вимогам.'
    if (values.confirm !== values.password) found.confirm = 'Паролі не збігаються.'
    if (!values.agree) found.agree = 'Потрібна згода з правилами спільноти.'
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    try {
      await completeRegistration({
        email,
        ...values,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        group: values.group.trim().toUpperCase(),
        year: detectedStudy.year,
        specialty: detectedStudy.specialty,
      })
      navigate('/profile/edit?welcome=1', { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="text-white/75">
        Пошту <strong className="text-white">{email}</strong> підтверджено. Перевірте ваші дані й придумайте пароль.
      </p>

      {detectedInst && (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3.5 py-2.5 text-sm text-blue-100">
          З пошти визначено: <strong>{detectedInst.short}</strong>
          {detectedDept ? ` · кафедра ${detectedDept.toLowerCase()}` : ''}
          {detectedStudy.year ? ` · ${detectedStudy.year} курс` : ''}
        </div>
      )}

      <AccountTypePicker dark value={values.accountType} onChange={set('accountType')} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          placeholder="Ім’я"
          aria-label="Ім’я"
          autoComplete="given-name"
          value={values.firstName}
          onChange={(e) => set('firstName')(e.target.value)}
          error={errors.firstName}
          maxLength={40}
          autoFocus
        />
        <Input
          placeholder="Прізвище"
          aria-label="Прізвище"
          autoComplete="family-name"
          value={values.lastName}
          onChange={(e) => set('lastName')(e.target.value)}
          error={errors.lastName}
          maxLength={40}
        />
      </div>

      <Field id="reg-institute" label="Інститут" error={errors.institute}>
        <Select
          options={[{ value: '', label: 'Оберіть інститут' }, ...instituteOptions()]}
          value={values.institute}
          onChange={set('institute')}
          className="[&>button]:w-full [&>button]:whitespace-normal [&>button]:text-left [&_[role=listbox]]:w-full"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="reg-department" label="Кафедра">
          <Select
            options={[{ value: '', label: 'Не вказано' }, ...departmentOptions(values.institute)]}
            value={values.department}
            onChange={set('department')}
            className="[&>button]:w-full [&_[role=listbox]]:w-full"
          />
        </Field>
        <Input
          label={values.accountType === 'teacher' ? 'Група (необов’язково)' : 'Група'}
          placeholder="ІР-14"
          value={values.group}
          onChange={(e) => set('group')(e.target.value.toUpperCase())}
          error={errors.group}
          maxLength={12}
        />
      </div>

      <PasswordInput
        placeholder="Пароль"
        aria-label="Пароль"
        autoComplete="new-password"
        value={values.password}
        onChange={(e) => set('password')(e.target.value)}
        error={errors.password}
      />
      <PasswordRules password={values.password} />
      <PasswordInput
        placeholder="Повторіть пароль"
        aria-label="Повторіть пароль"
        autoComplete="new-password"
        value={values.confirm}
        onChange={(e) => set('confirm')(e.target.value)}
        error={errors.confirm}
      />
      <div>
        <Checkbox
          label="Погоджуюся з правилами спільноти LP Community"
          checked={values.agree}
          onChange={set('agree')}
          className="[&_span]:text-white/85"
        />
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

/** 3-step registration from slide 1: e-mail → code → details & password. */
export default function RegisterPage() {
  const { requestCode, verifyCode } = useAuth()
  const [step, setStep] = useState(0)
  const [email, setEmail] = useState('')

  return (
    <AuthCard>
      <Stepper steps={STEPS} current={step} />
      <h2 className="mt-6 mb-3 text-[1.75rem] font-extrabold">Реєстрація</h2>

      {step === 0 && (
        <EmailStep
          initialEmail={email}
          onDone={(e) => {
            setEmail(e)
            setStep(1)
          }}
        />
      )}
      {step === 1 && (
        <CodeStep
          email={email}
          onVerify={async (code) => {
            await verifyCode({ email, purpose: 'register', code })
            setStep(2)
          }}
          onResend={() => requestCode({ email, purpose: 'register' })}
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