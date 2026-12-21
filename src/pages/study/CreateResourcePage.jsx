import { useRef, useState } from 'react'
import { BookPlus, Globe, Lock, Paperclip, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { BackLink, PageHeader } from '@/components/layout'
import { Button, Card, ChipGroup, Field, Input, Select, Textarea } from '@/components/ui'
import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { STUDY_YEARS } from '@/constants/university'
import { useAuth } from '@/hooks/useAuth'
import { ACCEPTED_FILES, createResource, MAX_FILE_MB } from '@/services/resourcesService'
import { cn } from '@/utils/cn'

const SUBJECT_OPTIONS = Object.entries(SUBJECTS).map(([value, s]) => ({ value, label: s.label }))
// Як у профілі: 1–4 курс бакалаврату, 5–6 — 1–2 курс магістратури.
const COURSE_OPTIONS = STUDY_YEARS

/** Students add materials for themselves; staff can also add them for everyone. */
export default function CreateResourcePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [values, setValues] = useState({
    visibility: user.isStaff ? 'public' : 'private',
    type: 'notes',
    title: '',
    subject: 'programming',
    course: String(user.year ?? 1),
    author: user.isStaff ? '' : user.fullName,
    authorInfo: '',
    description: '',
    toc: '',
    url: '',
    pages: '',
    format: '',
    level: '',
    copiesTotal: '1',
    copiesAvailable: '1',
    shelf: '',
  })
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const isPublic = values.visibility === 'public'
  // Підручники з примірниками в бібліотеці додає лише адміністрація для всіх.
  const typeOptions = Object.entries(RESOURCE_TYPES)
    .filter(([value]) => value !== 'textbook' || (user.isStaff && isPublic))
    .map(([value, t]) => ({ value, label: t.single }))

  const set = (key) => (value) => {
    setValues((v) => {
      const next = { ...v, [key]: value }
      if (key === 'visibility' && value === 'private' && v.type === 'textbook') next.type = 'notes'
      return next
    })
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }))
  }

  const validate = () => {
    const found = {}
    if (values.title.trim().length < 2) found.title = 'Вкажіть назву матеріалу.'
    if (values.type === 'programming' && !/^https?:\/\/\S+$/i.test(values.url.trim())) found.url = 'Вкажіть посилання, що починається з https://'
    if (values.url.trim() && !/^https?:\/\/\S+$/i.test(values.url.trim())) found.url = 'Посилання має починатися з https://'
    if ((values.type === 'notes' || values.type === 'methodical') && !file && !values.description.trim() && !values.url.trim()) {
      found.file = 'Додайте файл, посилання або хоча б опис.'
    }
    if (file && file.size > MAX_FILE_MB * 1024 * 1024) found.file = `Файл більший за ${MAX_FILE_MB} МБ.`
    if (values.type === 'textbook') {
      const total = Number(values.copiesTotal)
      const available = Number(values.copiesAvailable)
      if (!total || total < 1) found.copiesTotal = 'Вкажіть кількість примірників.'
      else if (available < 0 || available > total) found.copiesAvailable = 'Наявних не може бути більше, ніж усього.'
    }
    if (values.pages && !(Number(values.pages) > 0)) found.pages = 'Кількість сторінок має бути додатним числом.'
    return found
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      const id = await createResource({ ...values, author: values.author || user.fullName }, values.type === 'textbook' ? null : file)
      navigate(`/study/${id}`, { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
      setSaving(false)
    }
  }

  return (
    <>
      <BackLink to="/study">Навчання</BackLink>
      <PageHeader
        title="Новий матеріал"
        description={user.isStaff ? 'Матеріал для всіх студентів або лише для вас.' : 'Конспект, методичка чи посилання — матеріал бачитимете лише ви.'}
      />
      <Card as="form" onSubmit={submit} noValidate className="flex max-w-3xl flex-col gap-5 p-6 sm:p-8">
        {user.isStaff ? (
          <Field id="resource-visibility" label="Хто бачить">
            <div role="radiogroup" aria-label="Хто бачить" className="grid gap-2 sm:grid-cols-2">
              {[
                { value: 'public', icon: Globe, label: 'Усі студенти', hint: 'Видалити зможе лише адміністрація' },
                { value: 'private', icon: Lock, label: 'Лише я', hint: 'Особистий матеріал' },
              ].map((o) => (
                <label
                  key={o.value}
                  aria-label={o.label}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-control border px-4 py-3 transition-colors',
                    values.visibility === o.value ? 'border-primary bg-primary/10' : 'border-line hover:border-line-strong',
                  )}
                >
                  <input type="radio" name="visibility" value={o.value} checked={values.visibility === o.value} onChange={() => set('visibility')(o.value)} className="sr-only" />
                  <o.icon className="mt-0.5 size-5 shrink-0 text-link" aria-hidden />
                  <span>
                    <span className="block font-semibold">{o.label}</span>
                    <span className="block text-xs text-muted">{o.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </Field>
        ) : (
          <p className="flex items-center gap-2 rounded-control bg-surface-2 px-4 py-3 text-sm text-muted">
            <Lock className="size-4 shrink-0 text-link" aria-hidden />
            Матеріал бачитимете й зможете видалити лише ви.
          </p>
        )}

        <Field id="resource-type" label="Тип">
          <ChipGroup label="Тип" options={typeOptions} value={values.type} onChange={set('type')} />
        </Field>
        <Input label="Назва" required maxLength={160} placeholder="Наприклад, «Конспект з лінійної алгебри»" value={values.title} onChange={(e) => set('title')(e.target.value)} error={errors.title} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field id="resource-subject" label="Предмет" className="sm:col-span-2">
            <Select options={SUBJECT_OPTIONS} value={values.subject} onChange={set('subject')} className="[&>button]:w-full" />
          </Field>
          <Field id="resource-course" label="Курс">
            <Select options={COURSE_OPTIONS} value={values.course} onChange={set('course')} className="[&>button]:w-full" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Автор" maxLength={120} placeholder={user.fullName} value={values.author} onChange={(e) => set('author')(e.target.value)} />
          <Input label="Про автора / джерело" maxLength={120} placeholder="Кафедра, видавництво, рік" value={values.authorInfo} onChange={(e) => set('authorInfo')(e.target.value)} />
        </div>
        <Textarea label="Опис" rows={3} maxLength={1000} placeholder="Що всередині, для чого знадобиться" value={values.description} onChange={(e) => set('description')(e.target.value)} />
        <Textarea label="Зміст" rows={3} maxLength={2000} placeholder="Кожна тема з нового рядка" value={values.toc} onChange={(e) => set('toc')(e.target.value)} />

        <div className="grid gap-4 sm:grid-cols-3">
          {values.type !== 'programming' && (
            <Input label="Сторінок" type="number" min={1} max={9999} placeholder="—" value={values.pages} onChange={(e) => set('pages')(e.target.value)} error={errors.pages} />
          )}
          <Input
            label="Формат"
            maxLength={60}
            placeholder={values.type === 'textbook' ? 'Друковане видання' : values.type === 'programming' ? 'Онлайн' : 'Визначиться за файлом'}
            value={values.format}
            onChange={(e) => set('format')(e.target.value)}
          />
          {values.type === 'programming' && (
            <Input label="Рівень" maxLength={40} placeholder="Початковий" value={values.level} onChange={(e) => set('level')(e.target.value)} />
          )}
        </div>

        {values.type === 'textbook' ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Примірників усього" type="number" min={1} max={999} value={values.copiesTotal} onChange={(e) => set('copiesTotal')(e.target.value)} error={errors.copiesTotal} />
            <Input label="У наявності" type="number" min={0} max={999} value={values.copiesAvailable} onChange={(e) => set('copiesAvailable')(e.target.value)} error={errors.copiesAvailable} />
            <Input label="Де взяти" maxLength={120} placeholder="Абонемент, головний корпус" value={values.shelf} onChange={(e) => set('shelf')(e.target.value)} />
          </div>
        ) : (
          <>
            <Input
              label={values.type === 'programming' ? 'Посилання' : 'Посилання (необов’язково)'}
              required={values.type === 'programming'}
              type="url"
              placeholder="https://"
              maxLength={500}
              value={values.url}
              onChange={(e) => set('url')(e.target.value)}
              error={errors.url}
            />
            {values.type !== 'programming' && (
              <Field id="resource-file" label="Файл" hint={`PDF, Word, PowerPoint, TXT або фото, до ${MAX_FILE_MB} МБ.`} error={errors.file}>
                <div className="flex flex-wrap items-center gap-2">
                  <Button type="button" variant="secondary" leftIcon={Paperclip} onClick={() => fileRef.current?.click()}>
                    {file ? 'Інший файл' : 'Обрати файл'}
                  </Button>
                  {file && (
                    <span className="flex min-w-0 items-center gap-2 rounded-full bg-surface-2 py-1 pr-1 pl-3 text-sm">
                      <span className="truncate">{file.name}</span>
                      <button type="button" onClick={() => setFile(null)} aria-label="Прибрати файл" className="rounded-full p-1 hover:bg-surface-3">
                        <X className="size-3.5" aria-hidden />
                      </button>
                    </span>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept={ACCEPTED_FILES}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden
                    onChange={(e) => {
                      setFile(e.target.files?.[0] ?? null)
                      setErrors((er) => ({ ...er, file: undefined }))
                      e.target.value = ''
                    }}
                  />
                </div>
              </Field>
            )}
          </>
        )}

        {errors.form && (
          <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
            {errors.form}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Button as={Link} to="/study" variant="secondary">
            Скасувати
          </Button>
          <Button type="submit" leftIcon={BookPlus} loading={saving}>
            Додати матеріал
          </Button>
        </div>
      </Card>
    </>
  )
}
