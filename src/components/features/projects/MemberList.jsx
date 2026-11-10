import { Crown } from 'lucide-react'
import { Avatar, Badge } from '@/components/ui'

/** Project team list. The first member is the owner. */
export function MemberList({ members, currentUserName }) {
  return (
    <ul className="flex flex-col gap-1">
      {members.map((m, i) => (
        <li key={m.name} className="flex items-center gap-3 rounded-control p-2 animate-fade-up">
          <Avatar name={m.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 truncate text-sm font-semibold">
              {m.name}
              {m.name === currentUserName && (
                <Badge tone="primary" size="sm">
                  Ви
                </Badge>
              )}
            </p>
            <p className="truncate text-xs text-muted">{m.role}</p>
          </div>
          {i === 0 && <Crown className="size-4 shrink-0 text-amber-fg" role="img" aria-label="Автор проєкту" />}
        </li>
      ))}
    </ul>
  )
}
