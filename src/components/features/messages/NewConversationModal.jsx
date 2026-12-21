import { useDeferredValue, useState } from 'react'
import { MessageSquare, Users } from 'lucide-react'
import { Avatar, Button, Input, Modal } from '@/components/ui'
import { SearchField } from '@/components/widgets/SearchField'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { useAsync } from '@/hooks/useAsync'
import { useOnlineIds } from '@/hooks/useOnline'
import { MAX_GROUP_MEMBERS } from '@/services/messagesService'
import { searchStudents } from '@/services/studentsService'
import { cn } from '@/utils/cn'
import { StudentPicker } from './StudentPicker'

function DirectPicker({ open, onSelect }) {
  const [q, setQ] = useState('')
  const query = useDeferredValue(q)
  const { data, loading } = useAsync(() => (open ? searchStudents(query) : Promise.resolve([])), `${open}:${query}`)
  const results = (data ?? []).filter((s) => !s.blockedAt)
  const online = useOnlineIds()

  return (
    <>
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
    </>
  )
}

function GroupForm({ onCreate }) {
  const [title, setTitle] = useState('')
  const [members, setMembers] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return setError('Вкажіть назву групи.')
    if (members.length === 0) return setError('Додайте хоча б одного учасника.')
    setSaving(true)
    setError('')
    try {
      await onCreate(title, members)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Input label="Назва групи" required maxLength={80} placeholder="Наприклад, «Футбол у четвер»" value={title} onChange={(e) => (setTitle(e.target.value), setError(''))} />
      <div>
        <p className="mb-2 text-sm font-medium">
          Учасники <span className="text-muted">· {members.length + 1} з {MAX_GROUP_MEMBERS}</span>
        </p>
        <StudentPicker selected={members} onChange={(ids) => (setMembers(ids), setError(''))} max={MAX_GROUP_MEMBERS - 1} />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger-fg">
          {error}
        </p>
      )}
      <Button type="submit" leftIcon={Users} loading={saving}>
        Створити групу
      </Button>
    </form>
  )
}

/** Start a direct conversation or create a group. */
export function NewConversationModal({ open, onClose, onSelect, onCreateGroup }) {
  const [mode, setMode] = useState('direct')
  const tabs = [
    { value: 'direct', label: 'Особисте', icon: MessageSquare },
    { value: 'group', label: 'Група', icon: Users },
  ]

  return (
    <Modal open={open} onClose={onClose} title="Нове повідомлення" description={mode === 'direct' ? 'Оберіть студента, якому хочете написати.' : 'Назвіть групу й додайте учасників.'}>
      <div role="tablist" aria-label="Тип розмови" className="mb-4 grid grid-cols-2 gap-1 rounded-control bg-surface-2 p-1">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={mode === t.value}
            onClick={() => setMode(t.value)}
            className={cn('flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold transition-colors', mode === t.value ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg')}
          >
            <t.icon className="size-4" aria-hidden />
            {t.label}
          </button>
        ))}
      </div>
      {mode === 'direct' ? <DirectPicker open={open} onSelect={onSelect} /> : <GroupForm key={String(open)} onCreate={onCreateGroup} />}
    </Modal>
  )
}
