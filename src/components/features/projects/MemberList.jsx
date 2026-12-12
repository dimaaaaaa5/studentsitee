import { Crown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, Badge } from '@/components/ui'
import { useOnlineIds } from '@/hooks/useOnline'

/**
 * Project team list. The first member is the owner.
 * Members are matched by account id (`userId`); names open the student's profile.
 */
export function MemberList({ members, currentUser }) {
  const online = useOnlineIds()
  return (
    <ul className="flex flex-col gap-1">
      {members.map((m, i) => {
        const isMe = Boolean(m.userId) && m.userId === currentUser?.id
        // Своє ім'я показуємо актуальним, навіть якщо його змінили після створення проєкту.
        const name = isMe ? currentUser.fullName : m.name
        const to = isMe ? '/profile' : m.userId ? `/students/${m.userId}` : null
        const content = (
          <>
            <Avatar
              name={name}
              src={isMe ? currentUser.avatarUrl : m.avatarUrl}
              tone={isMe ? currentUser.avatarTone : m.avatarTone}
              status={!isMe && online.has(m.userId) ? 'online' : undefined}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-sm font-semibold">
                {name}
                {isMe && (
                  <Badge tone="primary" size="sm">
                    Ви
                  </Badge>
                )}
              </p>
              <p className="truncate text-xs text-muted">{m.role}</p>
            </div>
            {i === 0 && <Crown className="size-4 shrink-0 text-amber-fg" role="img" aria-label="Автор проєкту" />}
          </>
        )
        return (
          <li key={m.userId ?? `${i}-${m.name}`} className="animate-fade-up">
            {to ? (
              <Link to={to} className="flex items-center gap-3 rounded-control p-2 transition-colors hover:bg-surface-2">
                {content}
              </Link>
            ) : (
              <div className="flex items-center gap-3 rounded-control p-2">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
