import { useState } from 'react'
import { Rocket } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { BackLink, ContentWithAside, PageHeader } from '@/components/layout'
import { ProjectCard } from '@/components/features/projects/ProjectCard'
import { Button, Card, Field, Input, Select, TagInput, Textarea } from '@/components/ui'
import { ROLE_SUGGESTIONS, SKILL_SUGGESTIONS } from '@/constants/projects'
import { useAuth } from '@/hooks/useAuth'
import { createProject } from '@/services/projectsService'
import { ToneSwatchPicker } from '@/components/widgets/ToneSwatchPicker'
import { cn } from '@/utils/cn'
import { plural } from '@/utils/format'

const TONE_CHOICES = ['primary', 'violet', 'cyan', 'green', 'amber', 'orange', 'pink']
const STATUS_CHOICES = [
  { value: 'recruiting', label: 'Шукаємо учасників' },
  { value: 'active', label: 'Вже в розробці' },
]
const SIZE_OPTIONS = [2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50].map((n) => ({ value: String(n), label: `${n} ${plural(n, ['особа', 'особи', 'осіб'])}` }))

const INITIAL = {
  title: '',
  description: '',
  details: '',
  skills: [],
  lookingFor: [],
  status: 'recruiting',
  maxMembers: '5',
  tone: 'primary',
}

function validate(v) {
  const errors = {}
  if (v.title.trim().length < 3) errors.title = 'Назва має містити щонайменше 3 символи.'
  if (v.description.trim().length < 20) errors.description = 'Опишіть проєкт хоча б кількома словами (від 20 символів).'
  if (v.skills.length === 0) errors.skills = 'Додайте хоча б одну навичку.'
  if (v.status === 'recruiting' && v.lookingFor.length === 0) errors.lookingFor = 'Вкажіть, кого ви шукаєте.'
  return errors
}

export default function CreateProjectPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const fullName = `${user.firstName} ${user.lastName}`

  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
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
      const project = await createProject(values, user)
      navigate(`/projects/${project.id}`, { replace: true })
    } catch (err) {
      setErrors({ form: err.message })
      setSubmitting(false)
    }
  }

  // Live preview uses the same card as the listing.
  const preview = {
    id: 'preview',
    title: values.title,
    description: values.description,
    status: values.status,
    tone: values.tone,
    skills: values.skills,
    lookingFor: values.lookingFor,
    members: [{ userId: user.id, name: fullName, role: 'Автор проєкту', avatarUrl: user.avatarUrl, avatarTone: user.avatarTone }],
    maxMembers: Number(values.maxMembers),
    ownerId: user.id,
  }

  const aside = (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-muted">Попередній перегляд</p>
      <ProjectCard project={preview} to={null} />
      <p className="text-xs text-subtle">Так проєкт виглядатиме у списку.</p>
    </div>
  )

  return (
    <>
      <BackLink to="/projects">Проєкти</BackLink>
      <PageHeader title="Новий проєкт" description="Розкажіть про ідею — і знайдіть людей, які допоможуть її втілити." />
      <ContentWithAside aside={aside}>
        <Card as="form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 p-6 sm:p-8">
          <Input
            label="Назва"
            required
            placeholder="Наприклад, «Розумна аудиторія»"
            maxLength={80}
            value={values.title}
            onChange={(e) => set('title')(e.target.value)}
            error={errors.title}
          />
          <Textarea
            label="Короткий опис"
            required
            rows={2}
            maxLength={160}
            placeholder="Одне-два речення: що робить проєкт і для кого"
            value={values.description}
            onChange={(e) => set('description')(e.target.value)}
            error={errors.description}
            hint={`${values.description.length}/160`}
          />
          <Textarea
            label="Детальніше"
            rows={5}
            maxLength={2000}
            placeholder="Поточний стан, плани, як ви працюєте. Порожній рядок — новий абзац."
            value={values.details}
            onChange={(e) => set('details')(e.target.value)}
          />
          <TagInput
            label="Потрібні навички"
            required
            placeholder="React, Python, Figma…"
            value={values.skills}
            onChange={set('skills')}
            suggestions={SKILL_SUGGESTIONS}
            error={errors.skills}
          />
          <TagInput
            label="Кого шукаєте"
            required={values.status === 'recruiting'}
            placeholder="Frontend, UI/UX…"
            value={values.lookingFor}
            onChange={set('lookingFor')}
            suggestions={ROLE_SUGGESTIONS}
            max={6}
            error={errors.lookingFor}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="project-status" label="Статус">
              <div role="radiogroup" aria-label="Статус" className="flex flex-col gap-2">
                {STATUS_CHOICES.map((s) => (
                  <label
                    key={s.value}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 rounded-control border px-4 py-3 text-sm font-medium transition-colors',
                      values.status === s.value ? 'border-primary bg-primary/10' : 'border-line hover:border-line-strong',
                    )}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={s.value}
                      checked={values.status === s.value}
                      onChange={() => set('status')(s.value)}
                      className="size-4 accent-[var(--lp-primary)]"
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </Field>
            <div className="flex flex-col gap-5">
              <Field id="project-size" label="Розмір команди">
                <Select options={SIZE_OPTIONS} value={values.maxMembers} onChange={set('maxMembers')} className="[&>button]:w-full" />
              </Field>
              <Field id="project-tone" label="Колір обкладинки">
                <ToneSwatchPicker label="Колір обкладинки" value={values.tone} onChange={set('tone')} tones={TONE_CHOICES} variant="gradient" />
              </Field>
            </div>
          </div>

          {errors.form && (
            <p role="alert" className="rounded-control border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger-fg">
              {errors.form}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button as={Link} to="/projects" variant="secondary">
              Скасувати
            </Button>
            <Button type="submit" leftIcon={Rocket} loading={submitting}>
              Опублікувати проєкт
            </Button>
          </div>
        </Card>
      </ContentWithAside>
    </>
  )
}
