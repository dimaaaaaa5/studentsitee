import { VenetianMask } from 'lucide-react'
import { tone as getTone } from '@/constants/theme'
import { cn } from '@/utils/cn'

const SIZES = { sm: 'size-9 [&_svg]:size-4', md: 'size-11 [&_svg]:size-5', lg: 'size-16 [&_svg]:size-8' }

/** Mask avatar — makes it obvious the person is anonymous (no initials, no photo). */
export function AnonAvatar({ tone = 'violet', size = 'md', className, label }) {
  return (
    <span role="img" aria-label={label ?? 'Анонімний користувач'} className={cn('inline-flex shrink-0 items-center justify-center rounded-full text-white', getTone(tone).solid, SIZES[size], className)}>
      <VenetianMask aria-hidden />
    </span>
  )
}
