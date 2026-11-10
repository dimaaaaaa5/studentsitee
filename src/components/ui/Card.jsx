import { cn } from '@/utils/cn'

const PADDING = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' }

/**
 * Surface container used for every panel in the template.
 * `interactive` adds the hover lift/glow used on clickable cards.
 */
export function Card({ as: Component = 'div', padding = 'md', interactive = false, className, ...props }) {
  return (
    <Component
      className={cn(
        'panel min-w-0 shadow-card', // min-w-0: cards in grids must not be stretched by nowrap/truncated content
        PADDING[padding],
        interactive &&
          'cursor-pointer transition-[transform,box-shadow,border-color] duration-300 ease-smooth hover:-translate-y-0.5 hover:border-line-strong hover:shadow-glow',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('mb-4 flex items-start justify-between gap-3', className)} {...props} />
}

export function CardTitle({ as: Component = 'h3', className, ...props }) {
  return <Component className={cn('text-heading', className)} {...props} />
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm leading-relaxed text-muted', className)} {...props} />
}

export function CardFooter({ className, ...props }) {
  return <div className={cn('mt-5 flex items-center gap-3', className)} {...props} />
}
