import { cn } from '@/utils/cn'

const SIZES = { sm: 'size-9 [&_svg]:size-4', md: 'size-10 [&_svg]:size-[1.15rem]', lg: 'size-12 [&_svg]:size-5' }
const VARIANTS = {
  // Bordered square — header bell / theme / settings buttons
  surface: 'bg-surface border border-line text-muted hover:text-fg hover:border-line-strong hover:bg-surface-2',
  ghost: 'text-muted hover:text-fg hover:bg-surface-2',
  primary: 'bg-primary text-primary-fg hover:bg-primary-hover',
}

/** Square icon-only button. `label` is required for accessibility. */
export function IconButton({
  as: Component = 'button',
  icon: Icon,
  label,
  size = 'md',
  variant = 'surface',
  dot = false,
  count = 0,
  className,
  children,
  ...props
}) {
  return (
    <Component
      type={Component === 'button' ? 'button' : undefined}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-control transition-colors duration-200',
        'disabled:pointer-events-none disabled:opacity-50',
        SIZES[size],
        VARIANTS[variant],
        className,
      )}
      {...props}
    >
      {Icon ? <Icon aria-hidden /> : children}
      {count > 0 && (
        <span
          className="absolute -top-1.5 -right-1.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-danger px-1 text-[0.625rem] font-bold text-white ring-2 ring-bg-elevated"
          aria-hidden
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
      {dot && !count && (
        <span className="absolute top-2 right-2 size-2 rounded-full bg-danger ring-2 ring-surface" aria-hidden />
      )}
    </Component>
  )
}
