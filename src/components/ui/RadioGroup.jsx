import { useId } from 'react'
import { cn } from '@/utils/cn'

/**
 * Accessible radio group built on native <input type="radio"> (arrow keys, Tab, screen
 * readers work natively) with fully custom visuals via `renderOption(option, checked)`.
 */
export function RadioGroup({ label, name, options, value, onChange, renderOption, className, optionClassName }) {
  const autoName = useId()
  return (
    <div role="radiogroup" aria-label={label} className={className}>
      {options.map((opt) => {
        const checked = opt.value === value
        return (
          <label
            key={opt.value}
            className={cn('relative cursor-pointer rounded-control has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary', optionClassName)}
          >
            <input
              type="radio"
              name={name ?? autoName}
              value={opt.value}
              checked={checked}
              onChange={() => onChange(opt.value)}
              aria-label={opt.ariaLabel}
              className="sr-only"
            />
            {renderOption(opt, checked)}
          </label>
        )
      })}
    </div>
  )
}
