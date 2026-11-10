import { cn } from '@/utils/cn'

/** Icon + text rows (date, location, organizer…) used in previews and cards. */
export function MetaList({ items, className }) {
  return (
    <ul className={cn('flex flex-col gap-2', className)}>
      {items.filter(Boolean).map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-start gap-2.5 text-sm text-muted">
          <Icon className="mt-0.5 size-4 shrink-0 text-link" aria-hidden />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  )
}
