import { TONES } from '@/constants/theme'
import { cn } from '@/utils/cn'

const SIZES = {
  sm: 'h-5 px-2 text-[0.6875rem] gap-1',
  md: 'h-6 px-2.5 text-xs gap-1.5',
  lg: 'h-8 px-3.5 text-sm gap-1.5',
}

/**
 * Small label.
 *  - variant "soft" | "solid": tinted or filled with a tone color
 *  - variant "overlay": dark translucent pill used on card covers ("Бібліотека")
 *  - variant "outline": neutral bordered pill
 */
export function Badge({ tone = 'primary', variant = 'soft', size = 'md', icon: Icon, dot, className, children, ...props }) {
  const toneClasses = TONES[tone] ?? TONES.primary
  const variantClasses = {
    soft: toneClasses.soft,
    solid: toneClasses.solid,
    overlay: 'bg-black/45 text-white backdrop-blur-sm',
    outline: 'border border-line text-muted',
  }[variant]

  return (
    <span
      className={cn('inline-flex items-center whitespace-nowrap rounded-full font-semibold', SIZES[size], variantClasses, className)}
      {...props}
    >
      {dot && <span className={cn('size-1.5 rounded-full', toneClasses.bar)} aria-hidden />}
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  )
}
