/* oxlint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- clicking the box only focuses the real <input>, which is keyboard-accessible */
import { useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'
import { Field } from './Field'

/**
 * Multi-value input: type and press Enter / comma to add, Backspace to remove the last tag,
 * or pick from suggestions. Values are case-insensitively unique.
 */
export function TagInput({ label, hint, error, value, onChange, suggestions = [], placeholder, max = 10, required }) {
  const [draft, setDraft] = useState('')
  const inputRef = useRef(null)
  const id = useId()

  const has = (tag) => value.some((v) => v.toLowerCase() === tag.toLowerCase())
  const add = (raw) => {
    const tag = raw.trim().replace(/,$/, '')
    if (!tag || has(tag) || value.length >= max) return
    onChange([...value, tag])
    setDraft('')
  }
  const remove = (tag) => onChange(value.filter((v) => v !== tag))

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(draft)
    } else if (e.key === 'Backspace' && !draft && value.length) {
      remove(value.at(-1))
    }
  }

  const available = suggestions.filter((s) => !has(s) && s.toLowerCase().includes(draft.trim().toLowerCase())).slice(0, 8)

  return (
    <Field id={id} label={label} hint={hint ?? `Enter або кома — додати. До ${max} значень.`} error={error} required={required}>
      <div
        onClick={() => inputRef.current?.focus()}
        className={cn(
          'flex min-h-11 w-full flex-wrap items-center gap-1.5 rounded-control border border-line bg-field px-2.5 py-1.5 transition-[border-color,box-shadow]',
          'focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/20 hover:border-line-strong',
          error && 'border-danger',
        )}
      >
        {value.map((tag) => (
          <span key={tag} className="inline-flex h-7 items-center gap-1 rounded-full bg-primary/15 pr-1 pl-3 text-sm font-medium text-primary-soft-fg">
            {tag}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                remove(tag)
              }}
              aria-label={`Видалити ${tag}`}
              className="flex size-5 items-center justify-center rounded-full hover:bg-primary/25"
            >
              <X className="size-3" aria-hidden />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => add(draft)}
          placeholder={value.length ? '' : placeholder}
          disabled={value.length >= max}
          aria-invalid={Boolean(error) || undefined}
          className="h-8 min-w-24 flex-1 bg-transparent px-1 text-[0.9375rem] text-fg placeholder:text-subtle focus:outline-none"
        />
      </div>
      {available.length > 0 && value.length < max && (
        <div className="flex flex-wrap gap-1.5" aria-label="Підказки">
          {available.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="h-7 rounded-full border border-dashed border-line-strong px-2.5 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-fg"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </Field>
  )
}
