import { Download, ExternalLink, Library } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatCount } from '@/utils/format'

/** One-line status per resource type: copies / downloads / online. */
export function ResourceAvailability({ resource: r, reserved = false, className }) {
  if (r.type === 'textbook') {
    const available = r.copies.available - (reserved ? 1 : 0)
    return (
      <span className={cn('flex items-center gap-1.5 text-xs', available > 0 ? 'text-green-fg' : 'text-danger-fg', className)}>
        <Library className="size-3.5" aria-hidden />
        {available > 0 ? `В наявності: ${available} з ${r.copies.total}` : 'Немає в наявності'}
      </span>
    )
  }
  if (r.type === 'programming') {
    return (
      <span className={cn('flex items-center gap-1.5 text-xs text-muted', className)}>
        <ExternalLink className="size-3.5" aria-hidden />
        {[r.format ?? 'Онлайн', r.level].filter(Boolean).join(' · ')}
      </span>
    )
  }
  return (
    <span className={cn('flex items-center gap-1.5 text-xs text-muted', className)}>
      <Download className="size-3.5" aria-hidden />
      {[r.filePath ? `Файл ${r.format ?? ''}`.trim() : r.url ? 'Посилання' : null, r.downloads ? `${formatCount(r.downloads)} завантажень` : null, r.pages ? `${r.pages} с.` : null]
        .filter(Boolean)
        .join(' · ') || 'Без файлу'}
    </span>
  )
}
