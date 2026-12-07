import { Crown } from 'lucide-react'
import { Avatar, Badge } from '@/components/ui'

/**
 * Project team list. The first member is the owner.
 * Members are matched by account id (`userId`), so renaming a profile keeps the «Ви» mark
 * and two people with the same name are still two separate rows.
 */
export function MemberList({ members, currentUser }) {
  return (
    <ul className="flex flex-col gap-1">
      {members.map((m, i) => {
        const isMe = Boolean(m.userId) && m.userId === currentUser?.id
        // Своє ім'я показуємо актуальним, навіть якщо його змінили після створення проєкту.
        const name = isMe ? currentUser.fullName : m.name
        return (
          <li key={m.userId ?? `${i}-${m.name}`} className="flex items-center gap-3 rounded-control p-2 animate-fade-up">
            <Avatar name={name} src={isMe ? currentUser.avatarUrl : undefined} tone={isMe ? currentUser.avatarTone : undefined} size="sm" />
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
          </li>
        )
      })}
    </ul>
  )
}
