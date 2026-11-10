import { Check } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Numbered steps ("1 Пошта · 2 Код · 3 Пароль", slide 1). */
export function Stepper({ steps, current, className }) {
  return (
    <ol className={cn('flex items-center justify-between gap-2', className)} aria-label="Кроки">
      {steps.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex items-center gap-2.5" aria-current={active ? 'step' : undefined}>
            <span
              className={cn(
                'flex size-9 items-center justify-center rounded-full text-sm font-bold transition-colors',
                active && 'bg-primary text-white',
                done && 'bg-success text-white',
                !active && !done && 'bg-white/10 text-white/70',
              )}
            >
              {done ? <Check className="size-4" role="img" aria-label="Виконано" /> : i + 1}
            </span>
            <span className={cn('text-sm font-medium sm:text-base', active ? 'text-white' : 'text-white/60')}>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
