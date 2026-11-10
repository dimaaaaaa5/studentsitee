import { useState } from 'react'
import { Send } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { BackLink, ContentWithAside, PageHeader } from '@/components/layout'
import { ListingCard } from '@/components/features/market/ListingCard'
import { Button, Card, Checkbox, Field, Input, RadioGroup, Select, Textarea } from '@/components/ui'
import { CONDITIONS, MARKET_CATEGORIES } from '@/constants/categories'
import { tone as getTone } from '@/constants/theme'
import { PRICE_UNITS } from '@/data/market'
import { useAuth } from '@/hooks/useAuth'
import { createListing } from '@/services/marketService'
import { cn } from '@/utils/cn'

const INITIAL = {
  title: '',
  category: 'books',
  price: '',
  free: false,
  priceUnit: '',
  negotiable: false,
  condition: 'good',
  description: '',
  location: '',
  contact: '',
}

function validate(v) {
  const e = {}
  if (v.title.trim().length < 3) e.title = 'Назва має містити щонайменше 3 символи.'
  if (!v.free && !(Number(v.price) > 0)) e.price = 'Вкажіть ціну більшу за 0 або позначте «Безкоштовно».'
  if (!v.free && Number(v.price) > 1_000_000) e.price = 'Занадто велика ціна.'
  if (v.description.trim().length < 10) e.description = 'Додайте опис (від 10 символів).'
  if (v.location.trim().length < 2) e.location = 'Вкажіть, де можна забрати.'
  if (v.contact.trim().length < 3) e.contact = 'Вкажіть контакт для зв’язку.'
  return e
}

export default function CreateListingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const isService = values.category === 'services'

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
    const listing = await createListing(values, user)
    navigate(`/market/${listing.id}`, { replace: true })
  }

  const preview = {
    id: 'preview',
    title: values.title,
    category: values.category,
    price: values.free ? 0 : Number(values.price) || 0,
    priceUnit: isService ? values.priceUnit : undefined,
    condition: isService ? undefined : values.condition,
    negotiable: values.negotiable,
    location: values.location,
  }

  const aside = (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-muted">Попередній перегляд</p>
      <div className="max-w-72">
        <ListingCard listing={preview} to={null} />
      </div>
    </div>
  )

  return (
    <>
      <BackLink to="/market">Ринок</BackLink>
      <PageHeader title="Нове оголошення" description="Продайте непотрібне або запропонуйте свої послуги іншим студентам." />
      <ContentWithAside aside={aside}>
        <Card as="form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 p-6 sm:p-8">
          <Field id="listing-category" label="Категорія">
            <RadioGroup
              label="Категорія"
              value={values.category}
              onChange={set('category')}
              options={Object.entries(MARKET_CATEGORIES).map(([value, c]) => ({ value, ...c }))}
              className="grid grid-cols-2 gap-2 @xl:grid-cols-5"
              renderOption={(c, checked) => {
                const Icon = c.icon
                return (
                  <span
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-control border p-3 text-center text-sm font-medium transition-colors',
                      checked ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:border-line-strong hover:text-fg',
                    )}
                  >
                    <span className={cn('flex size-9 items-center justify-center rounded-lg', getTone(c.tone).soft)}>
                      <Icon className="size-5" aria-hidden />
                    </span>
                    {c.short ?? c.label}
                  </span>
                )
              }}
            />
          </Field>

          <Input
            label="Назва"
            required
            maxLength={80}
            placeholder={isService ? 'Наприклад, «Репетитор з математики»' : 'Наприклад, «Калькулятор Casio fx-991»'}
            value={values.title}
            onChange={(e) => set('title')(e.target.value)}
            error={errors.title}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Input
                label="Ціна, ₴"
                required={!values.free}
                type="number"
                min="1"
                inputMode="numeric"
                disabled={values.free}
                value={values.free ? '' : values.price}
                onChange={(e) => set('price')(e.target.value)}
                error={errors.price}
                placeholder="0"
              />
              <Checkbox label="Безкоштовно" checked={values.free} onChange={set('free')} />
              {!values.free && <Checkbox label="Можливий торг" checked={values.negotiable} onChange={set('negotiable')} />}
            </div>
            {isService ? (
              <Field id="listing-unit" label="Одиниця ціни">
                <Select options={PRICE_UNITS} value={values.priceUnit} onChange={set('priceUnit')} className="[&>button]:w-full" />
              </Field>
            ) : (
              <Field id="listing-condition" label="Стан">
                <RadioGroup
                  label="Стан"
                  value={values.condition}
                  onChange={set('condition')}
                  options={Object.entries(CONDITIONS).map(([value, c]) => ({ value, label: c.label }))}
                  className="grid grid-cols-2 gap-2"
                  renderOption={(c, checked) => (
                    <span
                      className={cn(
                        'block rounded-control border px-3 py-2.5 text-center text-sm font-medium transition-colors',
                        checked ? 'border-primary bg-primary/10' : 'border-line text-muted hover:border-line-strong hover:text-fg',
                      )}
                    >
                      {c.label}
                    </span>
                  )}
                />
              </Field>
            )}
          </div>

          <Textarea
            label="Опис"
            required
            rows={4}
            maxLength={1000}
            placeholder="Стан, комплектація, причина продажу або деталі послуги"
            value={values.description}
            onChange={(e) => set('description')(e.target.value)}
            error={errors.description}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Де забрати" required maxLength={60} placeholder="Гуртожиток №8, головний корпус…" value={values.location} onChange={(e) => set('location')(e.target.value)} error={errors.location} />
            <Input label="Контакт" required maxLength={60} placeholder="@telegram або телефон" value={values.contact} onChange={(e) => set('contact')(e.target.value)} error={errors.contact} hint="Показується покупцям після натискання «Показати контакт»." />
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button as={Link} to="/market" variant="secondary">
              Скасувати
            </Button>
            <Button type="submit" leftIcon={Send} loading={submitting}>
              Опублікувати
            </Button>
          </div>
        </Card>
      </ContentWithAside>
    </>
  )
}
