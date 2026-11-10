import { useState } from 'react'
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { EVENT_TYPES } from '@/constants/categories'
import { createEvent } from '@/services/eventsService'
import { dayKey } from '@/utils/date'

const TYPE_OPTIONS = Object.entries(EVENT_TYPES)
  .filter(([key]) => key !== 'deadline')
  .map(([value, t]) => ({ value, label: t.label }))

function validate(v) {
  const e = {}
  if (v.title.trim().length < 3) e.title = 'Вкажіть назву (щонайменше 3 символи).'
  if (!v.date) e.date = 'Оберіть дату.'
  if (!v.time) e.time = 'Оберіть час.'
  if (v.date && v.time && new Date(`${v.date}T${v.time}`) < new Date()) e.date = 'Подія не може бути в минулому.'
  if (v.location.trim().length < 3) e.location = 'Вкажіть місце проведення.'
  return e
}

/** "+ Подія" form. Saves to the local events store and reports the created event. */
export function CreateEventModal({ open, onClose, defaultDate, user, onCreated }) {
  const [today] = useState(() => dayKey(new Date()))
  const initial = () => ({
    title: '',
    type: 'meetup',
    date: dayKey(defaultDate && defaultDate >= new Date(new Date().toDateString()) ? defaultDate : new Date()),
    time: '18:00',
    location: '',
    description: '',
  })
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (key) => (val) => {
    setValues((v) => ({ ...v, [key]: val }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const close = () => {
    setValues(initial())
    setErrors({})
    onClose()
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    const event = await createEvent(values, user)
    setSaving(false)
    setValues(initial())
    onCreated(event)
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Нова подія"
      description="Подія з’явиться в календарі та в списку найближчих подій."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Скасувати
          </Button>
          <Button type="submit" form="create-event" loading={saving}>
            Створити подію
          </Button>
        </>
      }
    >
      <form id="create-event" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Input label="Назва" required data-autofocus value={values.title} onChange={(e) => set('title')(e.target.value)} error={errors.title} maxLength={80} placeholder="Наприклад, «Мітап з React»" />
        <Field id="event-type" label="Тип події">
          <Select options={TYPE_OPTIONS} value={values.type} onChange={set('type')} className="[&>button]:w-full" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Дата" required type="date" value={values.date} onChange={(e) => set('date')(e.target.value)} error={errors.date} min={today} className="[color-scheme:inherit]" />
          <Input label="Час" required type="time" value={values.time} onChange={(e) => set('time')(e.target.value)} error={errors.time} />
        </div>
        <Input label="Місце" required value={values.location} onChange={(e) => set('location')(e.target.value)} error={errors.location} placeholder="Корпус, аудиторія або онлайн" maxLength={80} />
        <Textarea label="Опис" rows={3} value={values.description} onChange={(e) => set('description')(e.target.value)} maxLength={500} placeholder="Про що подія і для кого" />
      </form>
    </Modal>
  )
}
