import { cn } from '@/utils/cn'

/** Three bouncing dots. */
export function TypingIndicator({ label = 'Співрозмовник пише…', className }) {
  return (
    <div className={cn('flex items-center gap-2 text-xs text-muted', className)} role="status" aria-label={label}>
      <span className="flex gap-1 rounded-2xl rounded-bl-md bg-surface-2 px-3.5 py-3">
        {[0, 150, 300].map((d) => (
          <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
        ))}
      </span>
      <span aria-hidden>{label}</span>
    </div>
  )
}
