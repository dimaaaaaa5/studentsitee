import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui'

/** Search input with icon and clear button, used by list pages. */
export function SearchField({ value, onChange, placeholder = 'Пошук…', label = 'Пошук', className }) {
  return (
    <Input
      type="search"
      leftIcon={Search}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={label}
      className={className}
      inputClassName="[&::-webkit-search-cancel-button]:hidden"
      rightElement={
        value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Очистити пошук"
            className="flex size-7 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg"
          >
            <X className="size-4" aria-hidden />
          </button>
        )
      }
    />
  )
}
