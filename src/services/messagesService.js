/**
 * Direct & group messaging — local demo.
 * Conversations are stored per account in localStorage. Recipients are mock students,
 * (no simulated replies). A real backend would replace the store with
 * GET /conversations, POST /conversations/:id/messages and a WebSocket for new messages.
 */
import { seedConversations } from '@/data/conversations'
import { createPersistentStore } from './createStore'

const stores = new Map()

/** One store per account. */
export function getConversationsStore(userId) {
  if (!stores.has(userId)) stores.set(userId, createPersistentStore(`lp:${userId}:conversations`, seedConversations()))
  return stores.get(userId)
}

const newId = () => crypto.randomUUID()
const lastMessage = (c) => c.messages.at(-1)

export const unreadCount = (c) => c.messages.filter((m) => m.authorId !== 'me' && new Date(m.sentAt) > new Date(c.lastReadAt)).length
export const totalUnread = (list) => list.reduce((n, c) => n + (c.muted ? 0 : unreadCount(c)), 0)

/** Most recent activity first. */
export const sortConversations = (list) => [...list].sort((a, b) => new Date(lastMessage(b)?.sentAt ?? 0) - new Date(lastMessage(a)?.sentAt ?? 0))

const update = (store, id, fn) => store.set((list) => list.map((c) => (c.id === id ? fn(c) : c)))

export function markRead(store, id) {
  update(store, id, (c) => ({ ...c, lastReadAt: new Date().toISOString() }))
}

export function markUnread(store, id) {
  // Make the last incoming message count as unread again.
  update(store, id, (c) => {
    const lastIncoming = [...c.messages].reverse().find((m) => m.authorId !== 'me')
    return lastIncoming ? { ...c, lastReadAt: new Date(new Date(lastIncoming.sentAt).getTime() - 1000).toISOString() } : c
  })
}

export const toggleMute = (store, id) => update(store, id, (c) => ({ ...c, muted: !c.muted }))
export const deleteConversation = (store, id) => store.set((list) => list.filter((c) => c.id !== id))

/** Send a message. Replies will arrive from the backend (WebSocket) once it exists. */
export function sendMessage(store, conversationId, text) {
  const trimmed = text.trim()
  if (!trimmed) return
  const now = new Date().toISOString()
  update(store, conversationId, (c) => ({ ...c, lastReadAt: now, messages: [...c.messages, { id: newId(), authorId: 'me', text: trimmed, sentAt: now }] }))
}

/** Open an existing direct conversation with a student, or create an empty one. */
export function openDirectConversation(store, studentId) {
  const existing = store.getSnapshot().find((c) => c.type === 'direct' && c.participantIds[0] === studentId)
  if (existing) return existing.id
  const conv = { id: `conv-${newId().slice(0, 8)}`, type: 'direct', participantIds: [studentId], lastReadAt: new Date().toISOString(), muted: false, messages: [] }
  store.set((list) => [conv, ...list])
  return conv.id
}
