import { useState } from 'react'
import { Megaphone } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { BackLink, PageHeader } from '@/components/layout'
import { Button, Card, Checkbox, ChipGroup, Field, Input, Select, Textarea } from '@/components/ui'
import { ANNOUNCEMENT_CATEGORIES } from '@/constants/categories'
import { useAuth } from '@/hooks/useAuth'
import { createAnnouncement } from '@/services/announcementsService'

const CATEGORY_OPTIONS = Object.entries(ANNOUNCEMENT_CATEGORIES).map(([value, c]) => ({ value, label: c.label }))
const AUTHOR_TYPES = [
  { value: 'official', label: 'Офіційне джерело' },
  { value: 'company', label: 'Компанія' },
]
const INITIAL = {
  category: 'news',
  title: '',
  excerpt: '',
  body: '',
  location: '',
  contact: '',
  deadline: '',
  authorName: 'Львівська політехніка',
  authorRole: 'Офіційне джерело',
  authorType: 'official',
  pinned: false,
}
const today = () => new Date().toISOString().slice(0, 10)

function validate(v) {
  const errors = {}
  if (v.authorName.trim().length < 2) errors.authorName = 'Вкажіть, від кого оголошення.'
  if (v.title.trim().length < 3) errors.title = 'Заголовок має містити щонайменше 3 символи.'
  if (v.excerpt.trim().length < 10) errors.excerpt = 'Коротко опишіть оголошення (від 10 символів).'
  if (v.deadline && v.deadline < today()) errors.deadline = 'Дата вже минула.'
  return errors
}

/** Staff (moderator / admin) publish announcements about the university. */
export default function CreateAnnouncementPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key] || errors.form) setErrors((e) => ({ ...e, [key]: undefined, form: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setSubmitting(true)
    try {
      const id = await createAnnouncement(values)
      navigate(`/announcements/${id}`, { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
      setSubmitting(false)
    }
  }

  // Оголошення про Політехніку публікує лише адміністрація.
  if (!user.isStaff) return <Navigate to="/announcements" replace />

  return (
    <>
      <BackLink to="/announcements">Оголошення</BackLink>
      <PageHeader title="Нове оголошення" description="Офіційні новини та можливості Політехніки. Студентам — сповіщення про нове оголошення." />
      <Card as="form" onSubmit={handleSubmit} noValidate className="flex max-w-3xl flex-col gap-5 p-6 sm:p-8">
        <Field id="announcement-category" label="Категорія">
          <ChipGroup label="Категорія" options={CATEGORY_OPTIONS} value={values.category} onChange={set('category')} />
        </Field>
        <Input label="Заголовок" required placeholder="Наприклад, «Зміни в розкладі сесії»" maxLength={160} value={values.title} onChange={(e) => set('title')(e.target.value)} error={errors.title} />
        <Textarea
          label="Коротко"
          required
          rows={2}
          maxLength={300}
          placeholder="Одне-два речення — показуються в списку оголошень"
          value={values.excerpt}
          onChange={(e) => set('excerpt')(e.target.value)}
          error={errors.excerpt}
          hint={`${values.excerpt.length}/300`}
        />
        <Textarea label="Детальніше" rows={5} maxLength={3000} placeholder="Деталі. Порожній рядок — новий абзац." value={values.body} onChange={(e) => set('body')(e.target.value)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Місце" placeholder="Головний корпус, ауд. 210" maxLength={120} value={values.location} onChange={(e) => set('location')(e.target.value)} />
          <Input label="Контакт" placeholder="email, телефон або посилання" maxLength={120} value={values.contact} onChange={(e) => set('contact')(e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Від кого" required maxLength={80} value={values.authorName} onChange={(e) => set('authorName')(e.target.value)} error={errors.authorName} />
          <Input label="Підпис" maxLength={60} value={values.authorRole} onChange={(e) => set('authorRole')(e.target.value)} placeholder="Офіційне джерело" />
        </div>
        <Field id="announcement-author-type" label="Тип джерела">
          <Select options={AUTHOR_TYPES} value={values.authorType} onChange={set('authorType')} className="[&>button]:w-full sm:max-w-64" />
        </Field>
        <Checkbox label="Закріпити вгорі списку" description="Закріплене оголошення приходить студентам як важливе сповіщення." checked={values.pinned} onChange={set('pinned')} />
        <Input
          label="Дедлайн"
          type="date"
          min={today()}
          value={values.deadline}
          onChange={(e) => set('deadline')(e.target.value)}
          error={errors.deadline}
          hint="Необов’язково."
          className="sm:max-w-56"
        />

        {errors.form && (
          <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
            {errors.form}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Button as={Link} to="/announcements" variant="secondary">
            Скасувати
          </Button>
          <Button type="submit" leftIcon={Megaphone} loading={submitting}>
            Опублікувати
          </Button>
        </div>
      </Card>
    </>
  )
}
