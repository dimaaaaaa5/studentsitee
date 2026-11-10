import { useState } from 'react'
import { Bell, BellOff, MailWarning, Trash2, UserRound, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, Badge, Button, ConfirmDialog, IconButton } from '@/components/ui'
import { formatStudyYear, getInstitute } from '@/constants/university'
import { ConversationAvatar } from './ConversationAvatar'

/** Side panel / sheet with participant info and conversation actions. */
export function ConversationDetails({ conversation, info, onClose, showHeader = true, onToggleMute, onMarkUnread, onDelete }) {
  const [confirm, setConfirm] = useState(false)
  const s = info.student

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {showHeader && (
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-bold">Деталі розмови</h2>
          {onClose && <IconButton icon={X} label="Закрити деталі" variant="ghost" size="sm" onClick={onClose} />}
        </div>
      )}
      <div className="flex flex-col items-center gap-2 px-5 py-6 text-center">
        <ConversationAvatar info={info} size="md" className="scale-150" />
        <p className="mt-4 text-lg font-bold">{info.title}</p>
        <p className="text-sm text-muted">{info.subtitle}</p>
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
          <h3 className="mb-2 text-sm font-semibold text-muted">Учасники · {info.members.length + 1}</h3>
          <ul className="flex flex-col gap-1">
            <li className="flex items-center gap-2.5 p-1.5 text-sm font-medium">
              <span className="flex size-7 items-center justify-center rounded-full bg-surface-3 text-xs font-bold">Ви</span>
              Ви
            </li>
            {info.members.map((m) => (
              <li key={m.id}>
                <Link to={`/students/${m.id}`} className="flex items-center gap-2.5 rounded-md p-1.5 text-sm font-medium hover:bg-surface-2">
                  <Avatar name={`${m.firstName} ${m.lastName}`} tone={m.avatarTone} size="xs" />
                  {m.firstName} {m.lastName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-auto flex flex-col gap-1 border-t border-line p-3">
        <Button variant="ghost" leftIcon={conversation.muted ? Bell : BellOff} onClick={onToggleMute} className="justify-start">
          {conversation.muted ? 'Увімкнути сповіщення' : 'Вимкнути сповіщення'}
        </Button>
        <Button variant="ghost" leftIcon={MailWarning} onClick={onMarkUnread} className="justify-start">
          Позначити непрочитаною
        </Button>
        <Button variant="ghost" leftIcon={Trash2} onClick={() => setConfirm(true)} className="justify-start text-danger-fg hover:bg-danger/10 hover:text-danger-fg">
          Видалити розмову
        </Button>
      </div>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false)
          onDelete()
        }}
        title="Видалити розмову?"
        description="Історію повідомлень буде видалено з цього браузера."
      />
    </div>
  )
}
