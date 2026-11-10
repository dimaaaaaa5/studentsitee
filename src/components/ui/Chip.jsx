import { cn } from '@/utils/cn'

/** Toggleable filter pill — category filters ("Усі", "Навчання", …). */
export function Chip({ active = false, className, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-200',
        active
          ? 'border-primary bg-primary text-primary-fg'
          : 'border-line bg-surface text-muted hover:border-line-strong hover:text-fg',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

/** Horizontally scrollable chip group bound to a single value. */
export function ChipGroup({ options, value, onChange, className, label }) {
  return (
    <div role="group" aria-label={label} className={cn('-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none', className)}>
      {options.map((opt) => (
        <Chip key={opt.value} active={opt.value === value} onClick={() => onChange(opt.value)}>
          {opt.label}
        </Chip>
      ))}
    </div>
  )
}
