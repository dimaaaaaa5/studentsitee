import { useRef, useState } from 'react'
import { SmilePlus } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useEscapeKey } from '@/hooks/useEscapeKey'
import { cn } from '@/utils/cn'

/** Small «+😊» button that opens a row of reactions. */
export function ReactionButton({ choices, onPick, mine, className }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useClickOutside(ref, () => setOpen(false), open)
  useEscapeKey(() => setOpen(false), open)

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Поставити реакцію"
        aria-expanded={open}
        className="flex size-7 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg"
      >
        <SmilePlus className="size-4" aria-hidden />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Реакції"
          className={cn('absolute bottom-full z-20 mb-1 flex gap-0.5 rounded-full border border-line bg-surface p-1 shadow-lg', mine ? 'right-0' : 'left-0')}
        >
          {choices.map((emoji) => (
            <button
              key={emoji}
              type="button"
              role="menuitem"
              onClick={() => {
                onPick(emoji)
                setOpen(false)
              }}
              aria-label={`Реакція ${emoji}`}
              className="rounded-full p-1 text-xl transition-transform hover:scale-125"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Reactions under a message: emoji + count; your own are highlighted and toggle on click. */
export function ReactionChips({ summary, onToggle, namesOf, mine }) {
  if (!summary.length) return null
  return (
    <ul className={cn('mt-1 flex flex-wrap gap-1', mine && 'justify-end')}>
      {summary.map((r) => (
        <li key={r.emoji}>
          <button
            type="button"
            onClick={() => onToggle(r.emoji)}
            aria-pressed={r.mine}
            title={namesOf(r.userIds)}
            aria-label={`${r.emoji} ${r.count}: ${namesOf(r.userIds)}`}
            className={cn(
              'flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm transition-colors',
              r.mine ? 'border-primary bg-primary/15 text-fg' : 'border-line bg-surface hover:bg-surface-2',
            )}
          >
            <span>{r.emoji}</span>
            {r.count > 1 && <span className="text-xs font-semibold tabular-nums">{r.count}</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}
