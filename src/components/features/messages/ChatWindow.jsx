import { useEffect } from 'react'
import { ArrowLeft, Info, MessageSquareText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, EmptyState, IconButton } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useGroupStarosta } from '@/hooks/useGroupStarosta'
import { isReadByOthers, markRead, REACTIONS, sendMessage, summarizeReactions, toggleReaction } from '@/services/messagesService'
import { findStudent } from '@/services/studentsService'
import { ChatComposer } from '../chat/ChatComposer'
import { ChatMessageList } from '../chat/ChatMessageList'
import { ConversationAvatar } from './ConversationAvatar'
import { authorName, groupTag } from './conversationHelpers'

/** Header + history + composer for one conversation. */
export function ChatWindow({ store, conversation: c, info, detailsOpen, onToggleDetails }) {
  // «друкує…» з'явиться, коли бекенд надсилатиме подію набору тексту (WebSocket).
  const typingId = null
  const { user } = useAuth()
  const starostaId = useGroupStarosta(info.isGroup ? c.id : null)

  // Opening a conversation (and new messages arriving while it is open) marks it read.
  useEffect(() => {
    markRead(store, c.id)
  }, [store, c.id, c.messages.length])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-3 py-3 sm:px-5">
        <IconButton as={Link} to="/messages" icon={ArrowLeft} label="До списку розмов" variant="ghost" size="sm" className="lg:hidden" />
        <ConversationAvatar info={info} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{info.title}</p>
          <p className="truncate text-xs text-muted">{typingId ? 'друкує…' : info.subtitle}</p>
        </div>
        <IconButton icon={Info} label="Деталі розмови" variant={detailsOpen ? 'primary' : 'ghost'} size="sm" aria-pressed={detailsOpen} onClick={onToggleDetails} />
      </header>

      <ChatMessageList
        messages={c.messages}
        isMine={(m) => m.authorId === 'me'}
        getAuthorName={info.isGroup ? (m) => authorName(m.authorId) : undefined}
        getAuthorTag={info.isGroup ? (m) => groupTag(m.authorId === 'me' ? user : findStudent(m.authorId), m.authorId === starostaId) : undefined}
        isRead={(m) => isReadByOthers(c, m)}
        reactions={{
          choices: REACTIONS,
          summaryOf: (m) => summarizeReactions(m.reactions, user.id),
          onToggle: (m, emoji) => toggleReaction(store, c.id, m.id, emoji).catch((err) => console.error(err)),
          namesOf: (ids) => ids.map((id) => (id === user.id ? 'Ви' : authorName(id) || 'Студент')).join(', '),
        }}
        renderAvatar={(m) => {
          if (m.authorId === 'me') return <Avatar name={user.fullName} src={user.avatarUrl} tone={user.avatarTone} size="xs" />
          const s = findStudent(m.authorId)
          return s ? <Avatar name={s.fullName} src={s.avatarUrl} tone={s.avatarTone} size="xs" /> : null
        }}
        typing={Boolean(typingId)}
        typingLabel={typingId ? `${authorName(typingId).split(' ')[0]} пише…` : undefined}
        empty={<EmptyState compact icon={MessageSquareText} title="Почніть розмову" description={`Напишіть перше повідомлення для ${info.title}.`} />}
      />

      <ChatComposer
        key={c.id}
        autoFocus
        allowFiles
        disabled={info.blocked}
        disabledText={`${info.title}: ${info.subtitle} — надсилати повідомлення не можна.`}
        onSend={(text, file) => sendMessage(store, c.id, text, file)}
      />
    </div>
  )
}
