import { cn } from '@/utils/cn'
import { Spinner } from './Spinner'
import { buttonSizes, buttonVariants } from './styles'

/**
 * Polymorphic button. Pass `as={Link}` (plus `to`) to render a router link.
 */
export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className,
  children,
  type,
  ...props
}) {
  const isButton = Component === 'button'
  const isDisabled = disabled || loading
  const iconSize = size === 'lg' ? 'size-5' : 'size-4'

  return (
    <Component
      type={isButton ? (type ?? 'button') : type}
      disabled={isButton ? isDisabled : undefined}
      aria-disabled={!isButton && isDisabled ? true : undefined}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-control font-semibold',
        'transition-[background-color,border-color,color,box-shadow,transform,filter] duration-200 ease-smooth',
        'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
        buttonSizes[size],
        buttonVariants[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Spinner size={size === 'lg' ? 'md' : 'sm'} /> : LeftIcon && <LeftIcon className={iconSize} aria-hidden />}
      {children}
      {RightIcon && !loading && <RightIcon className={iconSize} aria-hidden />}
    </Component>
  )
}
