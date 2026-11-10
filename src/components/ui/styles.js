import { cn } from '@/utils/cn'

// Class maps shared between several UI components.

export const buttonVariants = {
  // Filled blue — "Надіслати код", "+ Подія", "Фільтри"
  primary:
    'bg-primary text-primary-fg hover:bg-primary-hover active:bg-primary-active shadow-[0_8px_20px_-10px_var(--lp-primary)]',
  // Surface pill with border — "Сортування: Нові", "Сьогодні"
  secondary: 'bg-surface text-fg border border-line hover:border-line-strong hover:bg-surface-2',
  // Transparent outline
  outline: 'border border-line-strong text-fg hover:bg-surface-2',
  // Text-only
  ghost: 'text-muted hover:text-fg hover:bg-surface-2',
  // Tinted
  soft: 'bg-primary/15 text-link hover:bg-primary/25',
  danger: 'bg-danger text-white hover:brightness-110',
  // Inline link style — "Увійти"
  link: 'h-auto px-0 font-semibold text-fg underline-offset-4 hover:underline',
}

export const buttonSizes = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-[0.9375rem] gap-2',
  lg: 'h-14 px-7 text-base gap-2.5',
}

/** Base classes shared by Input, Textarea and the Dropdown trigger. */
export const controlClasses = cn(
  'w-full rounded-control border border-line bg-field text-fg placeholder:text-subtle',
  'transition-[border-color,box-shadow,background-color] duration-200',
  'hover:border-line-strong focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/20',
  'disabled:cursor-not-allowed disabled:opacity-60',
  'aria-invalid:border-danger aria-invalid:focus:ring-danger/20',
)
