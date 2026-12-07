import { useId } from 'react'
import { cn } from '@/utils/cn'
import { Field } from './Field'
import { controlClasses } from './styles'

const SIZES = { sm: 'h-9 text-sm', md: 'h-11 text-[0.9375rem]', lg: 'h-14 text-base' }

export function Input({
  id: idProp,
  label,
  hint,
  error,
  size = 'md',
  leftIcon: LeftIcon,
  rightElement,
  className,
  inputClassName,
  required,
  ...props
}) {
  const autoId = useId()
  const id = idProp ?? autoId
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative flex items-center">
        {LeftIcon && <LeftIcon className="pointer-events-none absolute left-4 size-[1.1rem] text-subtle" aria-hidden />}
        <input
          id={id}
          required={required}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses, SIZES[size], 'px-4', LeftIcon && 'pl-11', rightElement && 'pr-12', inputClassName)}
          {...props}
        />
        {rightElement && <div className="absolute right-2 flex items-center">{rightElement}</div>}
      </div>
    </Field>
  )
}

/** `resizable={false}` — fixed height with a scrollbar; otherwise the user can stretch it, but only up to max-h-80. */
export function Textarea({ id: idProp, label, hint, error, required, className, rows = 4, resizable = true, ...props }) {
  const autoId = useId()
  const id = idProp ?? autoId

  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(controlClasses, 'max-h-80 overflow-y-auto px-4 py-3 text-[0.9375rem] leading-relaxed', resizable ? 'resize-y' : 'resize-none')}
        {...props}
      />
    </Field>
  )
}
