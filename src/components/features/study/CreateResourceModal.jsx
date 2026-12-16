import { useState } from 'react'
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { RESOURCE_TYPES, SUBJECTS } from '@/constants/categories'
import { createResource } from '@/services/resourcesService'

const TYPE_OPTIONS = Object.entries(RESOURCE_TYPES).map(([value, item]) => ({ value, label: item.label }))
const SUBJECT_OPTIONS = Object.entries(SUBJECTS).map(([value, item]) => ({ value, label: item.label }))
const COURSE_OPTIONS = [1, 2, 3, 4, 5, 6].map((course) => ({ value: String(course), label: `${course} курс` }))

const INITIAL = {
  type: 'notes',
  title: '',
  subject: 'math',
  course: '1',
  author: '',
  authorInfo: '',
  description: '',
  toc: '',
  pages: '',
  format: '',
  level: '',
  url: '',
  copiesTotal: '',
  copiesAvailable: '',
  shelf: '',
  file: null,
}

function validate(values) {
  const errors = {}
  if (values.title.trim().length < 3) errors.title = 'Вкажіть назву (щонайменше 3 символи).'
  if (values.author.trim().length < 2) errors.author = 'Вкажіть автора або джерело.'
  if (values.description.trim().length < 10) errors.description = 'Опис має містити щонайменше 10 символів.'

  if (values.type === 'programming') {
    try {
      const url = new URL(values.url)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
    } catch {
      errors.url = 'Вкажіть коректне посилання http(s).'
    }
  }

  if (values.type === 'textbook') {
    const total = Number(values.copiesTotal)
    const available = Number(values.copiesAvailable)
    if (!total || total < 1) errors.copiesTotal = 'Вкажіть кількість примірників.'
    else if (available < 0 || available > total) errors.copiesAvailable = 'Наявних примірників не може бути більше за загальну кількість.'
  }

  if (values.file && values.file.type !== 'application/pdf') errors.file = 'Дозволено завантажувати лише PDF-файли.'
  if (values.file && values.file.size > 50 * 1024 * 1024) errors.file = 'Розмір PDF-файлу не може перевищувати 50 МБ.'
  return errors
}

export function CreateResourceModal({ open, onClose, onCreated }) {
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (key) => (value) => {
    setValues((current) => ({ ...current, [key]: value }))
    if (errors[key] || errors.form) setErrors((current) => ({ ...current, [key]: undefined, form: undefined }))
  }

  const close = () => {
    setValues(INITIAL)
    setErrors({})
    onClose()
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    try {
      await createResource({ ...values, toc: values.toc.split('\n') })
      setValues(INITIAL)
      setSaving(false)
      onCreated()
      onClose()
    } catch (error) {
      setErrors({ form: error.message })
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Новий навчальний матеріал"
      description="Матеріал з’явиться на сторінці бібліотеки для всіх студентів."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={close}>Скасувати</Button>
          <Button type="submit" form="create-resource" loading={saving}>Додати матеріал</Button>
        </>
      }
    >
      <form id="create-resource" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="resource-type" label="Тип матеріалу">
            <Select options={TYPE_OPTIONS} value={values.type} onChange={set('type')} className="[&>button]:w-full" />
          </Field>
          <Field id="resource-subject" label="Предмет">
            <Select options={SUBJECT_OPTIONS} value={values.subject} onChange={set('subject')} className="[&>button]:w-full" />
          </Field>
        </div>
        <Input label="Назва" required data-autofocus value={values.title} onChange={(event) => set('title')(event.target.value)} error={errors.title} maxLength={160} placeholder="Наприклад, «Лінійна алгебра»" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Автор або джерело" required value={values.author} onChange={(event) => set('author')(event.target.value)} error={errors.author} maxLength={100} />
          <Input label="Про автора" value={values.authorInfo} onChange={(event) => set('authorInfo')(event.target.value)} maxLength={100} placeholder="Наприклад, викладач кафедри" />
        </div>
        <Field id="resource-course" label="Курс">
          <Select options={COURSE_OPTIONS} value={values.course} onChange={set('course')} className="[&>button]:w-full sm:max-w-48" />
        </Field>
        <Textarea label="Опис" required rows={3} value={values.description} onChange={(event) => set('description')(event.target.value)} error={errors.description} maxLength={2000} />
        <Textarea label="Зміст" rows={4} value={values.toc} onChange={(event) => set('toc')(event.target.value)} placeholder="Кожен пункт — з нового рядка" maxLength={3000} />

        {values.type === 'textbook' && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Усього примірників" type="number" min="1" value={values.copiesTotal} onChange={(event) => set('copiesTotal')(event.target.value)} error={errors.copiesTotal} />
            <Input label="Наявно" type="number" min="0" value={values.copiesAvailable} onChange={(event) => set('copiesAvailable')(event.target.value)} error={errors.copiesAvailable} />
            <Input label="Шифр/полиця" value={values.shelf} onChange={(event) => set('shelf')(event.target.value)} maxLength={80} />
          </div>
        )}

        {values.type === 'programming' ? (
          <Input label="Посилання" required value={values.url} onChange={(event) => set('url')(event.target.value)} error={errors.url} placeholder="https://" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Кількість сторінок" type="number" min="1" value={values.pages} onChange={(event) => set('pages')(event.target.value)} />
            <Input label="Формат" value={values.format} onChange={(event) => set('format')(event.target.value)} placeholder="PDF або Друковане видання" maxLength={40} />
            <Field id="resource-file" label="PDF-файл" className="sm:col-span-2" error={errors.file}>
              <input
                id="resource-file"
                type="file"
                accept="application/pdf"
                className="block w-full rounded-control border border-line bg-field px-3 py-2 text-sm file:mr-3 file:rounded-control file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-primary-fg"
                onChange={(event) => set('file')(event.target.files?.[0] ?? null)}
              />
            </Field>
          </div>
        )}

        {errors.form && <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">{errors.form}</p>}
      </form>
    </Modal>
  )
}
