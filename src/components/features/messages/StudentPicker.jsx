import { useDeferredValue, useState } from 'react'
import { Check, X } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { SearchField } from '@/components/widgets/SearchField'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { useAsync } from '@/hooks/useAsync'
import { useOnlineIds } from '@/hooks/useOnline'
import { findStudent, searchStudents } from '@/services/studentsService'
import { cn } from '@/utils/cn'

/**
 * Pick several students (for a group). `selected` — array of ids; `exclude` — ids not to offer
 * (already in the group). Blocked students are not offered.
 */
export function StudentPicker({ selected, onChange, exclude = [], max = 49 }) {
  const [q, setQ] = useState('')
  const query = useDeferredValue(q)
  const { data, loading } = useAsync(() => searchStudents(query), query)
  const online = useOnlineIds()
  const results = (data ?? []).filter((s) => !exclude.includes(s.id) && !s.blockedAt)
  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : selected.length >= max ? selected : [...selected, id])

  return (
    <div className="flex flex-col gap-3">
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Обрані учасники">
          {selected.map((id) => {
            const s = findStudent(id)
            return (
              <li key={id} className="flex items-center gap-1.5 rounded-full bg-primary/10 py-0.5 pr-1 pl-1 text-sm">
                <Avatar name={s?.fullName ?? ''} src={s?.avatarUrl} tone={s?.avatarTone} size="xs" />
                <span className="max-w-36 truncate">{s?.fullName ?? 'Студент'}</span>
                <button type="button" onClick={() => toggle(id)} aria-label={`Прибрати ${s?.fullName ?? 'студента'}`} className="rounded-full p-1 hover:bg-primary/20">
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <SearchField value={q} onChange={setQ} placeholder="Ім’я або спеціальність…" label="Пошук студентів" />
      <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto">
        {results.map((s) => {
          const on = selected.includes(s.id)
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => toggle(s.id)}
                aria-pressed={on}
                className={cn('flex w-full items-center gap-3 rounded-control p-2.5 text-left transition-colors', on ? 'bg-primary/10' : 'hover:bg-surface-2')}
              >
                <Avatar name={s.fullName} src={s.avatarUrl} tone={s.avatarTone} size="sm" status={online.has(s.id) ? 'online' : undefined} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{s.fullName}</span>
                  <span className="block truncate text-xs text-muted">
                    {getInstitute(s.institute)?.short} · {formatStudyYear(s.year)} · {s.specialty}
                  </span>
                </span>
                <span className={cn('flex size-5 shrink-0 items-center justify-center rounded-md border', on ? 'border-primary bg-primary text-primary-fg' : 'border-line')}>
                  {on && <Check className="size-3.5" aria-hidden />}
                </span>
              </button>
            </li>
          )
        })}
        {!loading && results.length === 0 && <li className="py-6 text-center text-sm text-muted">Нікого не знайдено</li>}
      </ul>
    </div>
  )
}
