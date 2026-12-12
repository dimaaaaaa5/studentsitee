import { useState } from 'react'
import { Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { BackLink, PageHeader } from '@/components/layout'
import { Button, Card, ChipGroup, Field, Input, TagInput, Textarea } from '@/components/ui'
import { ToneSwatchPicker } from '@/components/widgets/ToneSwatchPicker'
import { COMMUNITY_CATEGORIES } from '@/constants/categories'
import { useActivity } from '@/hooks/useActivity'
import { createCommunity } from '@/services/communitiesService'

const TONE_CHOICES = ['primary', 'violet', 'cyan', 'green', 'amber', 'orange', 'pink']
const CATEGORY_OPTIONS = Object.entries(COMMUNITY_CATEGORIES).map(([value, c]) => ({ value, label: c.label }))

const INITIAL = { name: '', category: 'code', description: '', about: '', tags: [], schedule: '', location: '', contact: '', tone: 'primary' }

function validate(v) {
  const errors = {}
  if (v.name.trim().length < 2) errors.name = 'Назва має містити щонайменше 2 символи.'
  if (v.description.trim().length < 10) errors.description = 'Опишіть спільноту хоча б одним реченням (від 10 символів).'
  return errors
}

/** A student creates a community and becomes its administrator. */
export default function CreateCommunityPage() {
  const navigate = useNavigate()
  const { reloadActivity } = useActivity()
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
      const id = await createCommunity(values)
      // База додала автора в спільноту як адміністратора — оновлюємо «Мої спільноти».
      await reloadActivity()
      navigate(`/communities/${id}`, { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
      setSubmitting(false)
    }
  }

  return (
    <>
      <BackLink to="/communities">Спільноти</BackLink>
      <PageHeader title="Нова спільнота" description="Зберіть однодумців: ви станете адміністратором спільноти." />
      <Card as="form" onSubmit={handleSubmit} noValidate className="flex max-w-3xl flex-col gap-5 p-6 sm:p-8">
        <Input label="Назва" required placeholder="Наприклад, «Шаховий клуб ЛП»" maxLength={80} value={values.name} onChange={(e) => set('name')(e.target.value)} error={errors.name} />
        <Field id="community-category" label="Категорія">
          <ChipGroup label="Категорія" options={CATEGORY_OPTIONS} value={values.category} onChange={set('category')} />
        </Field>
        <Textarea
          label="Короткий опис"
          required
          rows={2}
          maxLength={300}
          placeholder="Чим займається спільнота — показується в списку"
          value={values.description}
          onChange={(e) => set('description')(e.target.value)}
          error={errors.description}
          hint={`${values.description.length}/300`}
        />
        <Textarea label="Детальніше" rows={4} maxLength={2000} placeholder="Для кого спільнота, що ви робите, як долучитися" value={values.about} onChange={(e) => set('about')(e.target.value)} />
        <TagInput label="Теги" placeholder="Python, Шахи, Англійська…" value={values.tags} onChange={set('tags')} max={6} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Коли зустрічаєтеся" placeholder="Щочетверга о 18:00" maxLength={80} value={values.schedule} onChange={(e) => set('schedule')(e.target.value)} />
          <Input label="Де" placeholder="Корпус 5, ауд. 210" maxLength={120} value={values.location} onChange={(e) => set('location')(e.target.value)} />
        </div>
        <Input label="Контакт" placeholder="@telegram_chat або посилання" maxLength={120} value={values.contact} onChange={(e) => set('contact')(e.target.value)} />
        <Field id="community-tone" label="Колір">
          <ToneSwatchPicker label="Колір спільноти" value={values.tone} onChange={set('tone')} tones={TONE_CHOICES} variant="gradient" />
        </Field>

        {errors.form && (
          <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
            {errors.form}
          </p>
        )}
        <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Button as={Link} to="/communities" variant="secondary">
            Скасувати
          </Button>
          <Button type="submit" leftIcon={Users} loading={submitting}>
            Створити спільноту
          </Button>
        </div>
      </Card>
    </>
  )
}
