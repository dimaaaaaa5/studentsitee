import { Avatar } from '@/components/ui'
import { cn } from '@/utils/cn'

/** Single avatar for direct chats; for groups — the group icon, or two overlapped member avatars. */
export function ConversationAvatar({ info, size = 'md', className }) {
  if (info.isGroup && info.avatarUrl) {
    return <Avatar name={info.title} src={info.avatarUrl} size={size} className={className} />
  }
  if (info.isGroup) {
    const [a, b] = info.members
    return (
      <span className={cn('relative inline-flex shrink-0', size === 'md' ? 'size-11' : 'size-9', className)} aria-label={info.title} role="img">
        {a && <Avatar name={a.fullName} src={a.avatarUrl} tone={a.avatarTone} size="xs" className="absolute top-0 left-0" />}
        {b && <Avatar name={b.fullName} src={b.avatarUrl} tone={b.avatarTone} size="xs" className="absolute right-0 bottom-0 rounded-full ring-2 ring-surface" />}
      </span>
    )
  }
  const s = info.student
  return <Avatar name={info.title} src={s?.avatarUrl} tone={s?.avatarTone} size={size} status={s?.online ? 'online' : undefined} className={className} />
}
