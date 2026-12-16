import { useState } from 'react'
import { cn } from '@/utils/cn'
import { RaccoonIcon } from './RaccoonIcon'

const LABELS = [
  '1 єнот з 5 — Дуже погано',
  '2 єноти з 5 — Погано',
  '3 єноти з 5 — Непогано',
  '4 єноти з 5 — Добре',
  '5 єнотів з 5 — Чудово!',
]

export function RaccoonRating({ value, onChange }) {
  const [preview, setPreview] = useState(null)
  const displayed = preview ?? value

  return (
    <fieldset className="min-w-0 text-center">
      <legend className="mx-auto text-heading">Як тобі LP Community?</legend>
      <div className="mx-auto my-3 flex max-w-sm justify-center" onPointerLeave={() => setPreview(null)}>
        {LABELS.map((label, index) => {
          const score = index + 1
          return (
            <label
              key={score}
              className="min-w-0 flex-1 cursor-pointer"
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setPreview(score)
              }}
            >
              <input
                type="radio"
                name="rating"
                value={score}
                aria-label={label}
                required
                checked={value === score}
                onChange={() => {
                  setPreview(null)
                  onChange(score)
                }}
                className="peer sr-only"
              />
              <RaccoonIcon
                className={cn(
                  'w-full rounded-control p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-link',
                  'motion-safe:transition-[color,opacity,scale,translate] motion-safe:duration-200',
                  score <= displayed ? 'text-link' : 'text-subtle opacity-60',
                  score === displayed && 'motion-safe:-translate-y-1 motion-safe:scale-105',
                )}
              />
            </label>
          )
        })}
      </div>
      <p className={cn('text-sm font-medium', displayed ? 'text-link' : 'text-muted')}>
        {LABELS[displayed - 1] ?? 'Обери оцінку від 1 до 5'}
      </p>
    </fieldset>
  )
}
