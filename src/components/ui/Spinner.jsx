import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

const SIZES = { xs: 'size-3.5', sm: 'size-4', md: 'size-5', lg: 'size-8' }

export function Spinner({ size = 'md', className, label = 'Завантаження…' }) {
  return (
    <Loader2 role="status" aria-label={label} className={cn('animate-spin text-current', SIZES[size], className)} />
  )
}
