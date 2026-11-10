import { Badge } from '@/components/ui'
import { tone as getTone } from '@/constants/theme'
import { cn } from '@/utils/cn'

/**
 * Gradient cover with a centered icon — replaces the template's emoji covers
 * (renders identically on every OS). Optional overlay badge in the top-left corner.
 */
export function CoverArt({ tone = 'primary', icon: Icon, badge, className, iconClassName, children }) {
  return (
    <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br', getTone(tone).gradient, className)}>
      <div className="pointer-events-none absolute -top-10 -right-8 size-40 rounded-full bg-white/10 blur-2xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-16 -left-10 size-44 rounded-full bg-black/15 blur-2xl" aria-hidden />
      {Icon && (
        <span className={cn('relative flex size-16 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm', iconClassName)}>
          <Icon className="size-8" strokeWidth={1.75} aria-hidden />
        </span>
      )}
      {badge && (
        <Badge variant="overlay" className="absolute top-3 left-3">
          {badge}
        </Badge>
      )}
      {children}
    </div>
  )
}
