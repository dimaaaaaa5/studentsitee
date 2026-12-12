/**
 * Direct messages — tables conversations / conversation_members / messages.
 * New messages arrive live through Supabase Realtime.
 * In a conversation object, authorId 'me' marks the current student's messages.
 */
import { supabase } from '@/lib/supabase'
import { run } from './api'
import { PROFILE_COLUMNS, requireUserId } from './authService'
import { createRemoteStore, dropRemoteStore, onStoresReset } from './createStore'
import { rememberStudents } from './studentsService'

const SELECT = `last_read_at, muted, conversation:conversations(id, type, title,
  conversation_members(user_id, profile:profiles(${PROFILE_COLUMNS})),
  messages(id, author_id, text, sent_at))`

const toMessage = (m, me) => ({ id: m.id, authorId: m.author_id === me ? 'me' : m.author_id, text: m.text, sentAt: m.sent_at })

async function loadConversations(me) {
  const rows = await run(supabase.from('conversation_members').select(SELECT).eq('user_id', me))
  return rows
    .filter((r) => r.conversation)
    .map(({ last_read_at, muted, conversation: c }) => {
      rememberStudents(c.conversation_members.map((m) => m.profile))
      return {
        id: c.id,
        type: c.type,
        title: c.title ?? undefined,
        participantIds: c.conversation_members.map((m) => m.user_id).filter((id) => id !== me),
        lastReadAt: last_read_at,
        muted,
        messages: c.messages.map((m) => toMessage(m, me)).sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt)),
      }
    })
}

const stores = new Map()
const channels = []

onStoresReset(() => {
  channels.splice(0).forEach((ch) => supabase.removeChannel(ch))
  stores.forEach(dropRemoteStore)
  stores.clear()
})

/** Conversations of one account, kept live. */
export function getConversationsStore(userId) {
  if (stores.has(userId)) return stores.get(userId)
  const store = createRemoteStore(() => loadConversations(userId))
  stores.set(userId, store)

  // Нові повідомлення від інших (свої вже додані одразу під час надсилання).
  const channel = supabase
    .channel(`messages:${userId}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, ({ new: m }) => {
      if (m.author_id === userId) return
      const known = store.getSnapshot().some((c) => c.id === m.conversation_id)
      if (!known) {
        store.refresh().catch(() => {}) // нова розмова
        return
      }
      store.set((list) =>
        list.map((c) => (c.id === m.conversation_id && !c.messages.some((x) => x.id === m.id) ? { ...c, messages: [...c.messages, toMessage(m, userId)] } : c)),
      )
    })
    .subscribe()
  channels.push(channel)
  return store
}

const lastMessage = (c) => c.messages.at(-1)

export const unreadCount = (c) => c.messages.filter((m) => m.authorId !== 'me' && new Date(m.sentAt) > new Date(c.lastReadAt)).length
export const totalUnread = (list) => list.reduce((n, c) => n + (c.muted ? 0 : unreadCount(c)), 0)

/** Most recent activity first. */
export const sortConversations = (list) => [...list].sort((a, b) => new Date(lastMessage(b)?.sentAt ?? 0) - new Date(lastMessage(a)?.sentAt ?? 0))

const update = (store, id, fn) => store.set((list) => list.map((c) => (c.id === id ? fn(c) : c)))

/** Own settings of a conversation (last read time, muted). */
const saveOwn = (id, patch) => run(supabase.from('conversation_members').update(patch).eq('conversation_id', id).eq('user_id', requireUserId()))

export function markRead(store, id) {
  const c = store.getSnapshot().find((x) => x.id === id)
  if (!c || unreadCount(c) === 0) return
  const now = new Date().toISOString()
  update(store, id, (x) => ({ ...x, lastReadAt: now }))
  saveOwn(id, { last_read_at: now }).catch(() => {})
}

export function markUnread(store, id) {
  // Make the last incoming message count as unread again.
  const c = store.getSnapshot().find((x) => x.id === id)
  const lastIncoming = c && [...c.messages].reverse().find((m) => m.authorId !== 'me')
  if (!lastIncoming) return
  const at = new Date(new Date(lastIncoming.sentAt).getTime() - 1000).toISOString()
  update(store, id, (x) => ({ ...x, lastReadAt: at }))
  saveOwn(id, { last_read_at: at }).catch(() => {})
}

export function toggleMute(store, id) {
  const c = store.getSnapshot().find((x) => x.id === id)
  if (!c) return
  update(store, id, (x) => ({ ...x, muted: !c.muted }))
  saveOwn(id, { muted: !c.muted }).catch(() => update(store, id, (x) => ({ ...x, muted: c.muted })))
}

/** Removes the conversation for the current student only. */
export function deleteConversation(store, id) {
  store.set((list) => list.filter((c) => c.id !== id))
  run(supabase.from('conversation_members').delete().eq('conversation_id', id).eq('user_id', requireUserId())).catch(() => store.refresh().catch(() => {}))
}

export async function sendMessage(store, conversationId, text) {
  const trimmed = text.trim()
  if (!trimmed) return
  const tempId = `tmp-${crypto.randomUUID()}`
  const now = new Date().toISOString()
  update(store, conversationId, (c) => ({ ...c, lastReadAt: now, messages: [...c.messages, { id: tempId, authorId: 'me', text: trimmed, sentAt: now }] }))
  try {
    const row = await run(supabase.from('messages').insert({ conversation_id: conversationId, text: trimmed }).select('id, sent_at').single())
    update(store, conversationId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === tempId ? { ...m, id: row.id, sentAt: row.sent_at } : m)) }))
  } catch (err) {
    // Не вдалося надіслати — прибираємо повідомлення, щоб не вводити в оману.
    update(store, conversationId, (c) => ({ ...c, messages: c.messages.filter((m) => m.id !== tempId) }))
    console.error(err)
  }
}

/** Opens (or creates) a direct conversation with a student. Returns its id. */
export async function openDirectConversation(store, studentId) {
  const id = await run(supabase.rpc('start_direct_conversation', { p_other_user: studentId }))
  if (!store.getSnapshot().some((c) => c.id === id)) await store.refresh()
  return id
}
