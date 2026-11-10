import { FlaskConical } from 'lucide-react'
import { cn } from '@/utils/cn'

/** Clearly marks behaviour that is simulated locally (no server). */
export function DemoNotice({ title = 'Демо-режим', children, className }) {
  return (
    <div role="note" className={cn('flex gap-3 rounded-control border border-amber/35 bg-amber/10 px-4 py-3 text-sm text-amber-fg', className)}>
      <FlaskConical className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <div className="mt-0.5 leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  )
}
