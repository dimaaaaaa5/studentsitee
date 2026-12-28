import { useRef, useState } from 'react'
import { Bell, BellOff, Crown, ImageOff, ImagePlus, LogOut, MailWarning, Pencil, Trash2, UserMinus, UserPlus, UserRound, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, Badge, Button, ConfirmDialog, IconButton, Input, Modal } from '@/components/ui'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { useAuth } from '@/hooks/useAuth'
import { useGroupStarosta } from '@/hooks/useGroupStarosta'
import { MAX_GROUP_MEMBERS } from '@/services/messagesService'
import { ConversationAvatar } from './ConversationAvatar'
import { groupTag } from './conversationHelpers'
import { AnonymousQuestions } from '../chat/AnonymousQuestions'
import { GroupArchive } from '../chat/GroupArchive'
import { StudentPicker } from './StudentPicker'

function GroupIconPicker({ hasIcon, onChange }) {
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (file) => {
    setBusy(true)
    setError('')
    try {
      await onChange(file)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex flex-wrap justify-center gap-1">
        <Button variant="ghost" size="sm" leftIcon={ImagePlus} loading={busy} onClick={() => ref.current?.click()}>
          {hasIcon ? 'Змінити іконку' : 'Додати іконку'}
        </Button>
        {hasIcon && (
          <Button variant="ghost" size="sm" leftIcon={ImageOff} disabled={busy} onClick={() => run(null)}>
            Прибрати
          </Button>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) run(file)
        }}
      />
      {error && (
        <p role="alert" className="text-xs text-danger-fg">
          {error}
        </p>
      )}
    </div>
  )
}

function RenameGroup({ title, onRename }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(title)
  const [error, setError] = useState('')
  if (!editing) {
    return (
      <Button variant="ghost" size="sm" leftIcon={Pencil} onClick={() => (setValue(title), setEditing(true))}>
        Перейменувати
      </Button>
    )
  }
  return (
    <form
      className="flex w-full flex-col gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        try {
          await onRename(value)
          setEditing(false)
        } catch (err) {
          setError(err.message)
        }
      }}
    >
      <Input aria-label="Назва групи" maxLength={80} value={value} onChange={(e) => (setValue(e.target.value), setError(''))} error={error} autoFocus />
      <div className="flex justify-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>
          Скасувати
        </Button>
        <Button type="submit" size="sm" disabled={!value.trim()}>
          Зберегти
        </Button>
      </div>
    </form>
  )
}

function AddMembersModal({ open, onClose, exclude, room, onAdd }) {
  const [selected, setSelected] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  return (
    <Modal open={open} onClose={onClose} title="Додати учасників" description={`Можна додати ще ${room}.`}>
      <StudentPicker selected={selected} onChange={setSelected} exclude={exclude} max={room} />
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger-fg">
          {error}
        </p>
      )}
      <Button
        className="mt-4 w-full"
        leftIcon={UserPlus}
        loading={saving}
        disabled={selected.length === 0}
        onClick={async () => {
          setSaving(true)
          try {
            await onAdd(selected)
            setSelected([])
            onClose()
          } catch (err) {
            setError(err.message)
          } finally {
            setSaving(false)
          }
        }}
      >
        Додати {selected.length > 0 ? `(${selected.length})` : ''}
      </Button>
    </Modal>
  )
}

/** Side panel / sheet with participant info and conversation actions. */
export function ConversationDetails({ conversation, info, onClose, showHeader = true, onToggleMute, onMarkUnread, onDelete, onRename, onAddMembers, onRemoveMember, onChangeIcon }) {
  const { user } = useAuth()
  const starostaId = useGroupStarosta(info.isGroup ? conversation.id : null)
  const [confirm, setConfirm] = useState(false)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)
  const [error, setError] = useState('')
  const s = info.student
  const isOwner = info.isGroup && conversation.ownerId === user.id
  // Іконку може змінити автор групи або адміністрація.
  const canEditIcon = info.isGroup && (isOwner || user.isStaff) && Boolean(onChangeIcon)
  const memberCount = info.members.length + 1

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {showHeader && (
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-bold">{info.isGroup ? 'Про групу' : 'Деталі розмови'}</h2>
          {onClose && <IconButton icon={X} label="Закрити деталі" variant="ghost" size="sm" onClick={onClose} />}
        </div>
      )}
      <div className="flex flex-col items-center gap-2 px-5 py-6 text-center">
        <ConversationAvatar info={info} size="md" className="scale-150" />
        <p className="mt-4 text-lg font-bold break-words">{info.title}</p>
        <p className="text-sm text-muted">{info.subtitle}</p>
        {canEditIcon && <GroupIconPicker hasIcon={Boolean(info.avatarUrl)} onChange={onChangeIcon} />}
        {isOwner && <RenameGroup title={info.title} onRename={onRename} />}
        {s && (
          <>
            <p className="text-sm text-muted">
              {getInstitute(s.institute)?.short} · {formatStudyYear(s.year)} · {s.specialty}
            </p>
            <div className="mt-1 flex flex-wrap justify-center gap-1.5">
              {s.skills.slice(0, 3).map((k) => (
                <Badge key={k} variant="outline" size="sm">
                  {k}
                </Badge>
              ))}
            </div>
            <Button as={Link} to={`/students/${s.id}`} variant="secondary" size="sm" leftIcon={UserRound} className="mt-3">
              Переглянути профіль
            </Button>
          </>
        )}
      </div>

      {info.isGroup && (
        <section className="border-t border-line px-5 py-4" aria-label="Учасники">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-muted">
              Учасники · {memberCount} з {MAX_GROUP_MEMBERS}
            </h3>
            {isOwner && memberCount < MAX_GROUP_MEMBERS && (
              <Button variant="ghost" size="sm" leftIcon={UserPlus} onClick={() => setAdding(true)}>
                Додати
              </Button>
            )}
          </div>
          <ul className="flex flex-col gap-1">
            <li className="flex items-center gap-2.5 p-1.5 text-sm font-medium">
              <Avatar name={user.fullName} src={user.avatarUrl} tone={user.avatarTone} size="xs" />
              <span className="flex-1">Ви</span>
              {groupTag(user, starostaId === user.id) && <span className="text-xs font-medium text-muted">{groupTag(user, starostaId === user.id)}</span>}
              {isOwner && <Crown className="size-4 text-amber-fg" role="img" aria-label="Автор групи" />}
            </li>
            {info.members.map((m) => (
              <li key={m.id} className="flex items-center gap-1">
                <Link to={`/students/${m.id}`} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-1.5 text-sm font-medium hover:bg-surface-2">
                  <Avatar name={m.fullName} src={m.avatarUrl} tone={m.avatarTone} size="xs" />
                  <span className="truncate">{m.fullName}</span>
                  {groupTag(m, starostaId === m.id) && <span className="ml-auto shrink-0 text-xs font-medium text-muted">{groupTag(m, starostaId === m.id)}</span>}
                  {conversation.ownerId === m.id && <Crown className="size-4 shrink-0 text-amber-fg" role="img" aria-label="Автор групи" />}
                </Link>
                {isOwner && <IconButton icon={UserMinus} label={`Прибрати ${m.fullName}`} variant="ghost" size="sm" onClick={() => setRemoving(m)} />}
              </li>
            ))}
          </ul>
          {error && (
            <p role="alert" className="mt-2 text-sm text-danger-fg">
              {error}
            </p>
          )}
        </section>
      )}
      <GroupArchive messages={conversation.messages} />
      {info.isGroup && <AnonymousQuestions conversationId={conversation.id} members={info.members} canManage={isOwner || user.isStaff} />}
      <div className="mt-auto flex flex-col gap-1 border-t border-line p-3">
        <Button variant="ghost" leftIcon={conversation.muted ? Bell : BellOff} onClick={onToggleMute} className="justify-start">
          {conversation.muted ? 'Увімкнути сповіщення' : 'Вимкнути сповіщення'}
        </Button>
        <Button variant="ghost" leftIcon={MailWarning} onClick={onMarkUnread} className="justify-start">
          Позначити непрочитаною
        </Button>
        <Button variant="ghost" leftIcon={info.isGroup ? LogOut : Trash2} onClick={() => setConfirm(true)} className="justify-start text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
          {info.isGroup ? 'Вийти з групи' : 'Видалити розмову'}
        </Button>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          onDelete()
        }}
        title={info.isGroup ? 'Вийти з групи?' : 'Видалити розмову?'}
        description={
          info.isGroup
            ? isOwner
              ? 'Ви більше не бачитимете повідомлень. Керування групою перейде до іншого учасника.'
              : 'Ви більше не бачитимете повідомлень цієї групи. Повернутися можна, лише якщо вас додадуть знову.'
            : 'Розмова зникне з вашого списку. У співрозмовника вона залишиться.'
        }
        confirmLabel={info.isGroup ? 'Вийти' : 'Видалити'}
      />
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={async () => {
          const m = removing
          setRemoving(null)
          try {
            await onRemoveMember(m.id)
          } catch (err) {
            setError(err.message)
          }
        }}
        title={`Прибрати ${removing?.fullName ?? ''} з групи?`}
        description="Учасник більше не бачитиме повідомлень групи."
        confirmLabel="Прибрати"
      />
      {isOwner && (
        <AddMembersModal
          open={adding}
          onClose={() => setAdding(false)}
          exclude={[user.id, ...info.members.map((m) => m.id)]}
          room={MAX_GROUP_MEMBERS - memberCount}
          onAdd={onAddMembers}
        />
      )}
    </div>
  )
}
