import { RotateCcw } from 'lucide-react'
import { plural } from '@/utils/format'

/** "Знайдено 12 оголошень · Скинути фільтри" row under list filters. */
export function ResultsSummary({ count, forms, filtered, onReset }) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3 text-sm text-muted" aria-live="polite">
      <span>
        {filtered ? 'Знайдено' : 'Усього'} <strong className="font-semibold text-fg">{count}</strong> {plural(count, forms)}
      </span>
      {filtered && (
        <button type="button" onClick={onReset} className="flex items-center gap-1.5 rounded-md font-semibold text-link hover:text-fg">
          <RotateCcw className="size-3.5" aria-hidden />
          Скинути фільтри
        </button>
      )}
    </div>
  )
}
