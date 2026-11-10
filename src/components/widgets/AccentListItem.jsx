import { tone as getTone } from '@/constants/theme'
import { cn } from '@/utils/cn'

/**
 * List row with a colored accent bar on the left (Оголошення / Популярні спільноти on slide 2).
 * Renders a <button>; pass `onClick`.
 */
export function AccentListItem({ tone = 'primary', title, meta, trailing, onClick, className }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'group relative flex w-full items-center gap-3 rounded-control py-2.5 pr-2 pl-5 text-left transition-colors hover:bg-surface-2',
          className,
        )}
      >
        <span className={cn('absolute top-2 bottom-2 left-1 w-1 rounded-full transition-[top,bottom] group-hover:top-1 group-hover:bottom-1', getTone(tone).bar)} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[1.0625rem] font-semibold transition-colors group-hover:text-link">{title}</span>
          {meta && <span className="mt-0.5 block truncate text-sm text-muted">{meta}</span>}
        </span>
        {trailing}
      </button>
    </li>
  )
}
