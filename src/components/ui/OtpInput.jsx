import { useRef } from 'react'
import { cn } from '@/utils/cn'

/**
 * N-digit code input (separate boxes). Supports typing, Backspace navigation,
 * arrow keys and pasting the whole code.
 */
export function OtpInput({ value, onChange, length = 6, error, disabled, autoFocus, label = 'Код підтвердження' }) {
  const refs = useRef([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const setAt = (i, d) => {
    const next = digits.slice()
    next[i] = d
    onChange(next.join('').slice(0, length))
  }
  const focus = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()

  const handleChange = (i, raw) => {
    const only = raw.replace(/\D/g, '')
    if (!only) return setAt(i, '')
    if (only.length > 1) {
      // Pasted or autofilled several digits
      onChange((value.slice(0, i) + only).slice(0, length))
      focus(i + only.length)
      return
    }
    setAt(i, only)
    focus(i + 1)
  }

  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !digits[i]) {
      e.preventDefault()
      setAt(i - 1, '')
      focus(i - 1)
    } else if (e.key === 'ArrowLeft') focus(i - 1)
    else if (e.key === 'ArrowRight') focus(i + 1)
  }

  return (
    <div role="group" aria-label={label} className="flex justify-between gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={d}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onFocus={(e) => e.target.select()}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          aria-label={`Цифра ${i + 1}`}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            'h-14 w-full min-w-0 rounded-control border border-line bg-field text-center text-2xl font-bold text-fg tabular-nums transition-[border-color,box-shadow]',
            'focus:border-primary focus:ring-4 focus:ring-primary/20 focus:outline-none disabled:opacity-60',
            error && 'border-danger',
          )}
        />
      ))}
    </div>
  )
}
