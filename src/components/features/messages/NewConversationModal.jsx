import { useDeferredValue, useState } from 'react'
import { Avatar, Modal } from '@/components/ui'
import { SearchField } from '@/components/widgets/SearchField'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { useAsync } from '@/hooks/useAsync'
import { useOnlineIds } from '@/hooks/useOnline'
import { searchStudents } from '@/services/studentsService'

/** Pick a student to start (or open) a direct conversation. */
export function NewConversationModal({ open, onClose, onSelect }) {
  const [q, setQ] = useState('')
  const query = useDeferredValue(q)
  const { data, loading } = useAsync(() => (open ? searchStudents(query) : Promise.resolve([])), `${open}:${query}`)
  const results = data ?? []
  const online = useOnlineIds()

  return (
    <Modal open={open} onClose={onClose} title="Нове повідомлення" description="Оберіть студента, якому хочете написати.">
      <SearchField value={q} onChange={setQ} placeholder="Ім’я або спеціальність…" label="Пошук студентів" />
      <ul className="mt-3 flex flex-col gap-1">
        {results.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => {
                setQ('')
                onSelect(s.id)
              }}
              className="flex w-full items-center gap-3 rounded-control p-2.5 text-left transition-colors hover:bg-surface-2"
            >
              <Avatar name={s.fullName} src={s.avatarUrl} tone={s.avatarTone} size="sm" status={online.has(s.id) ? 'online' : undefined} />
              <span className="min-w-0">
                <span className="block truncate font-semibold">{s.fullName}</span>
                <span className="block truncate text-xs text-muted">
                  {getInstitute(s.institute)?.short} · {formatStudyYear(s.year)} · {s.specialty}
                </span>
              </span>
            </button>
          </li>
        ))}
        {!loading && results.length === 0 && <li className="py-6 text-center text-sm text-muted">Нікого не знайдено</li>}
      </ul>
    </Modal>
  )
}
