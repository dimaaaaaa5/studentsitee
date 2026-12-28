import { useState } from 'react'
import { Save } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BackLink, PageHeader } from '@/components/layout'
import { AccountTypePicker } from '@/components/features/profile/AccountTypePicker'
import { AvatarEditor } from '@/components/features/profile/AvatarEditor'
import { Button, Card, Field, Input, Select, TagInput, Textarea } from '@/components/ui'
import { SKILL_SUGGESTIONS } from '@/constants/projects'
import {
  departmentOptions,
  formatStudyYear,
  getDepartmentName,
  getInstitute,
  instituteOptions,
  INTEREST_SUGGESTIONS,
  STUDY_YEARS,
  studyFromEmail,
} from '@/constants/university'
import { useAuth } from '@/hooks/useAuth'

const FIELDS = ['firstName', 'lastName', 'institute', 'department', 'year', 'specialty', 'group', 'bio', 'skills', 'interests', 'telegram', 'phone', 'contactEmail', 'avatarTone', 'avatarUrl', 'accountType']

function Section({ title, description, children }) {
  return (
    <Card as="section" aria-label={title} className="p-6 sm:p-8">
      <h2 className="text-heading">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </Card>
  )
}

export default function ProfileEditPage() {
  const { user, updateProfile } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const welcome = params.get('welcome') === '1'

  const detected = studyFromEmail(user.email)
  const lockInstitute = Boolean(detected.institute)
  const lockDepartment = Boolean(detected.department)
  const lockYear = Boolean(detected.year)
  const lockSpecialty = Boolean(detected.specialty)

  const [values, setValues] = useState(() => {
    const base = Object.fromEntries(
      FIELDS.map((f) => [f, f === 'year' ? String(user[f] ?? '') : (user[f] ?? '')]),
    )
    return {
      ...base,
      institute: detected.institute || base.institute,
      department: detected.department || base.department,
      year: detected.year ? String(detected.year) : base.year,
      specialty: detected.specialty || base.specialty,
    }
  })

  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value, ...(key === 'institute' ? { department: '' } : {}) }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const patch = (obj) => setValues((v) => ({ ...v, ...obj }))

  const changeAvatar = async (obj) => {
    if ('avatarUrl' in obj) await updateProfile({ avatarUrl: obj.avatarUrl })
    patch(obj)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    if (values.firstName.trim().length < 2) found.firstName = 'Вкажіть ім’я.'
    if (values.lastName.trim().length < 2) found.lastName = 'Вкажіть прізвище.'
    if (values.telegram && !/^@[a-zA-Z0-9_]{4,32}$/.test(values.telegram)) found.telegram = 'Формат: @username (латиниця, цифри, _).'
    if (values.phone && !/^\+?[0-9 ()-]{7,20}$/.test(values.phone)) found.phone = 'Формат: +380 67 123 45 67.'
    if (values.contactEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.contactEmail)) found.contactEmail = 'Неправильний формат пошти.'
    setErrors(found)
    if (Object.keys(found).length) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setSaving(true)
    try {
      await updateProfile({
        ...values,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        institute: detected.institute || values.institute,
        department: detected.department || values.department,
        specialty: (detected.specialty || values.specialty).trim(),
        group: values.group.trim().toUpperCase(),
        bio: values.bio.trim(),
        year: Number(detected.year || values.year),
      })
    } catch (err) {
      setErrors({ form: err.message })
      setSaving(false)
      return
    }
    navigate('/profile', { replace: true, state: { message: welcome ? 'Профіль створено. Ласкаво просимо до LP Community!' : 'Зміни збережено.' } })
  }

  const instObj = getInstitute(values.institute)
  const deptName = getDepartmentName(values.institute, values.department)

  return (
    <>
      {!welcome && <BackLink to="/profile">Профіль</BackLink>}
      <PageHeader
        title={welcome ? `Вітаємо, ${user.firstNameVocative}!` : 'Редагування профілю'}
        description={welcome ? 'Навчання ми заповнили з корпоративної пошти. Перевірте групу й розкажіть трохи про себе.' : 'Ці дані бачать інші студенти.'}
      />
      <form onSubmit={handleSubmit} noValidate className="flex max-w-3xl flex-col gap-5">
        <Section title="Фото та ім’я">
          <AvatarEditor name={`${values.firstName} ${values.lastName}`} avatarUrl={values.avatarUrl} avatarTone={values.avatarTone} onChange={changeAvatar} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Ім’я" required value={values.firstName} onChange={(e) => set('firstName')(e.target.value)} error={errors.firstName} maxLength={40} />
            <Input label="Прізвище" required value={values.lastName} onChange={(e) => set('lastName')(e.target.value)} error={errors.lastName} maxLength={40} />
          </div>
        </Section>

        <Section
          title="Навчання"
          description={
            lockInstitute || lockYear
              ? 'Поля, визначені за корпоративною поштою, заповнені автоматично та заблоковані від змін.'
              : undefined
          }
        >
          {lockInstitute ? (
            <Input
              label="Інститут (факультет)"
              value={instObj ? `${instObj.short} — ${instObj.name}` : values.institute}
              readOnly
              disabled
              hint="Визначено автоматично з корпоративної пошти."
            />
          ) : (
            <Field id="profile-institute" label="Інститут (факультет)">
              <Select
                options={instituteOptions()}
                value={values.institute}
                onChange={set('institute')}
                className="[&>button]:w-full [&>button]:whitespace-normal [&>button]:text-left [&_[role=listbox]]:w-full"
              />
            </Field>
          )}

          {lockDepartment ? (
            <Input
              label="Кафедра"
              value={deptName ? `Кафедра ${deptName.toLowerCase()}` : values.department}
              readOnly
              disabled
              hint="Визначено автоматично з корпоративної пошти."
            />
          ) : (
            <Field id="profile-department" label="Кафедра">
              <Select
                options={[{ value: '', label: 'Не вказано' }, ...departmentOptions(values.institute)]}
                value={values.department}
                onChange={set('department')}
                className="[&>button]:w-full [&_[role=listbox]]:w-full"
              />
            </Field>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            {lockYear ? (
              <Input
                label="Курс"
                value={formatStudyYear(values.year)}
                readOnly
                disabled
                hint="Визначено з року вступу."
              />
            ) : (
              <Field id="profile-year" label="Курс">
                <Select options={STUDY_YEARS} value={values.year} onChange={set('year')} className="[&>button]:w-full" />
              </Field>
            )}

            <Input
              label="Спеціальність"
              placeholder="Комп’ютерні науки"
              value={values.specialty}
              onChange={(e) => set('specialty')(e.target.value)}
              readOnly={lockSpecialty}
              disabled={lockSpecialty}
              hint={lockSpecialty ? 'Визначено автоматично.' : undefined}
              maxLength={60}
              className="sm:col-span-2"
            />
          </div>

          <AccountTypePicker value={values.accountType || 'student'} onChange={set('accountType')} />

          <Input
            label="Група"
            placeholder="ІР-14"
            value={values.group}
            onChange={(e) => set('group')(e.target.value)}
            maxLength={12}
            className="sm:max-w-48"
          />
        </Section>

        <Section title="Про себе">
          <Textarea label="Коротко про себе" rows={3} maxLength={300} placeholder="Чим цікавитеся, що шукаєте в спільноті" value={values.bio} onChange={(e) => set('bio')(e.target.value)} hint={`${values.bio.length}/300`} />
          <TagInput label="Навички" placeholder="React, Python, Figma…" value={values.skills} onChange={set('skills')} suggestions={SKILL_SUGGESTIONS} max={12} />
          <TagInput label="Інтереси" placeholder="Хакатони, футбол…" value={values.interests} onChange={set('interests')} suggestions={INTEREST_SUGGESTIONS} max={12} />
        </Section>

        <Section title="Контакти" description="Необов’язково. Їх бачать інші студенти у вашому профілі.">
          <Input label="Корпоративна пошта" value={user.email} readOnly disabled hint="Змінити не можна — це ваш логін." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Telegram" placeholder="@username" value={values.telegram} onChange={(e) => set('telegram')(e.target.value.trim())} error={errors.telegram} maxLength={33} />
            <Input label="Телефон" type="tel" placeholder="+380 67 123 45 67" value={values.phone} onChange={(e) => set('phone')(e.target.value)} error={errors.phone} maxLength={20} />
          </div>
          <Input label="Інша пошта" type="email" placeholder="name@gmail.com" value={values.contactEmail} onChange={(e) => set('contactEmail')(e.target.value.trim())} error={errors.contactEmail} maxLength={120} />
        </Section>

        {errors.form && (
          <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
            {errors.form}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button as={Link} to={welcome ? '/' : '/profile'} variant="secondary">
            {welcome ? 'Пропустити' : 'Скасувати'}
          </Button>
          <Button type="submit" leftIcon={Save} loading={saving}>
            Зберегти профіль
          </Button>
        </div>
      </form>
    </>
  )
}