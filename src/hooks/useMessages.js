import { useMemo } from 'react'
import { getConversationsStore, sortConversations, totalUnread } from '@/services/messagesService'
import { useAuth } from './useAuth'
import { useStore } from './useStore'

/** Conversations of the signed-in account (sorted) + its store for actions. */
export function useMessages() {
  const { user } = useAuth()
  const store = getConversationsStore(user.id)
  const list = useStore(store)
  return useMemo(() => ({ store, conversations: sortConversations(list), unread: totalUnread(list) }), [store, list])
}
