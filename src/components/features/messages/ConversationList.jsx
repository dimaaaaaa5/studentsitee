import { useMemo, useState } from 'react'
import { BellOff, MessageSquareDashed, SquarePen } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { EmptyState, IconButton } from '@/components/ui'
import { SearchField } from '@/components/widgets/SearchField'
import { unreadCount } from '@/services/messagesService'
import { cn } from '@/utils/cn'
import { formatChatTime } from '@/utils/date'
import { ConversationAvatar } from './ConversationAvatar'
import { describeConversation } from './conversationHelpers'

export function ConversationList({ conversations, onNewConversation, className }) {
  const [q, setQ] = useState('')

  const items = useMemo(() => {
    const query = q.trim().toLowerCase()
    return conversations
      .map((c) => ({ c, info: describeConversation(c), last: c.messages.at(-1), unread: unreadCount(c) }))
      .filter(({ info, last }) => !query || info.title.toLowerCase().includes(query) || last?.text.toLowerCase().includes(query))
  }, [conversations, q])

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
        <h1 className="text-xl font-bold">Повідомлення</h1>
        <IconButton icon={SquarePen} label="Нове повідомлення" size="sm" onClick={onNewConversation} />
      </div>
      <div className="px-4 pb-3">
        <SearchField value={q} onChange={setQ} placeholder="Пошук розмов…" label="Пошук розмов" />
      </div>
      {items.length === 0 ? (
        <EmptyState compact icon={MessageSquareDashed} title={q ? 'Нічого не знайдено' : 'Розмов поки немає'} description={q ? undefined : 'Почніть нову розмову зі студентом.'} />
      ) : (
        <ul className="flex-1 overflow-y-auto px-2 pb-2" aria-label="Розмови">
          {items.map(({ c, info, last, unread }) => (
            <li key={c.id}>
              <NavLink
                to={`/messages/${c.id}`}
                className={({ isActive }) =>
                  cn('flex items-center gap-3 rounded-control p-2.5 transition-colors', isActive ? 'bg-primary/15' : 'hover:bg-surface-2')
                }
              >
                <ConversationAvatar info={info} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn('truncate', unread ? 'font-bold' : 'font-semibold')}>{info.title}</span>
                    {c.muted && <BellOff className="size-3.5 shrink-0 text-subtle" role="img" aria-label="Сповіщення вимкнено" />}
                    {last && <span className={cn('ml-auto shrink-0 text-xs', unread ? 'font-semibold text-link' : 'text-subtle')}>{formatChatTime(last.sentAt)}</span>}
                  </span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span className={cn('truncate text-sm', unread ? 'text-fg' : 'text-muted')}>
                      {last ? `${last.authorId === 'me' ? 'Ви: ' : ''}${last.text}` : 'Немає повідомлень'}
                    </span>
                    {unread > 0 && (
                      <span className={cn('ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[0.6875rem] font-bold', c.muted ? 'bg-surface-3 text-muted' : 'bg-primary text-primary-fg')} role="img" aria-label={`${unread} непрочитаних`}>
                        {unread}
                      </span>
                    )}
                  </span>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
      <p className="border-t border-line px-4 py-2.5 text-[0.6875rem] leading-snug text-subtle">
        Демо: співрозмовники — тестові профілі, їхні відповіді генеруються автоматично. Листування зберігається лише в цьому браузері.
      </p>
    </div>
  )
}
