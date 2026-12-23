import { useState } from 'react'
import { MessagesSquare } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChatWindow } from '@/components/features/messages/ChatWindow'
import { ConversationDetails } from '@/components/features/messages/ConversationDetails'
import { ConversationList } from '@/components/features/messages/ConversationList'
import { describeConversation } from '@/components/features/messages/conversationHelpers'
import { NewConversationModal } from '@/components/features/messages/NewConversationModal'
import { Card, EmptyState, Modal } from '@/components/ui'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useOnlineIds } from '@/hooks/useOnline'
import { useMessages } from '@/hooks/useMessages'
import { addGroupMembers, createGroup, deleteConversation, markUnread, openDirectConversation, removeGroupMember, renameGroup, setGroupAvatar, toggleMute } from '@/services/messagesService'
import { cn } from '@/utils/cn'

/**
 * Повідомлення: list + chat (+ details).
 * Phones show either the list (/messages) or the chat (/messages/:id).
 */
export default function MessagesPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const { store, conversations } = useMessages()
  const [newOpen, setNewOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const wide = useMediaQuery('(min-width: 1280px)')

  const conversation = conversations.find((c) => c.id === conversationId)
  const online = useOnlineIds()
  const info = conversation && describeConversation(conversation, online)

  const renderDetails = (inDialog) =>
    conversation && (
    <ConversationDetails
      showHeader={!inDialog}
      conversation={conversation}
      info={info}
      onClose={() => setDetailsOpen(false)}
      onToggleMute={() => toggleMute(store, conversation.id)}
      onMarkUnread={() => {
        markUnread(store, conversation.id)
        setDetailsOpen(false)
        navigate('/messages')
      }}
      onDelete={() => {
        deleteConversation(store, conversation.id)
        setDetailsOpen(false)
        navigate('/messages', { replace: true })
      }}
      onRename={(title) => renameGroup(store, conversation.id, title)}
      onAddMembers={(ids) => addGroupMembers(store, conversation.id, ids)}
      onRemoveMember={(id) => removeGroupMember(store, conversation.id, id)}
      onChangeIcon={(file) => setGroupAvatar(store, conversation.id, file)}
    />
  )

  return (
    <Card padding="none" className="flex h-[calc(100dvh-var(--spacing-header)-var(--spacing-bottom-nav)-2.5rem)] overflow-hidden lg:h-[calc(100dvh-var(--spacing-header)-2rem)]">
      <ConversationList
        conversations={conversations}
        onNewConversation={() => setNewOpen(true)}
        className={cn('w-full border-line lg:w-80 lg:shrink-0 lg:border-r', conversationId && 'hidden lg:flex')}
      />

      <section className={cn('min-w-0 flex-1 flex-col', conversationId ? 'flex' : 'hidden lg:flex')} aria-label="Чат">
        {conversation ? (
          <ChatWindow store={store} conversation={conversation} info={info} detailsOpen={detailsOpen} onToggleDetails={() => setDetailsOpen((o) => !o)} />
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState
              icon={MessagesSquare}
              title={conversationId ? 'Розмову не знайдено' : 'Оберіть розмову'}
              description={conversationId ? 'Можливо, її було видалено.' : 'Виберіть розмову зі списку або почніть нову.'}
            />
          </div>
        )}
      </section>

      {/* Details: side panel on wide screens, dialog otherwise */}
      {conversation && detailsOpen && wide && <aside className="w-80 shrink-0 border-l border-line">{renderDetails(false)}</aside>}
      <Modal open={Boolean(conversation && detailsOpen && !wide)} onClose={() => setDetailsOpen(false)} title={info?.isGroup ? 'Про групу' : 'Деталі розмови'} bodyClassName="p-0">
        {renderDetails(true)}
      </Modal>

      <NewConversationModal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        onSelect={async (studentId) => {
          setNewOpen(false)
          navigate(`/messages/${await openDirectConversation(store, studentId)}`)
        }}
        onCreateGroup={async (title, memberIds) => {
          const id = await createGroup(store, title, memberIds)
          setNewOpen(false)
          navigate(`/messages/${id}`)
        }}
      />
    </Card>
  )
}
