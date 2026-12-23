/**
 * Direct and group messages — tables conversations / conversation_members / messages /
 * message_reactions. New messages, reactions and group changes arrive live (Supabase Realtime).
 * In a conversation object, authorId 'me' marks the current student's messages.
 */
import { supabase } from '@/lib/supabase'
import { run } from './api'
import { PROFILE_COLUMNS, requireUserId } from './authService'
import { createRemoteStore, dropRemoteStore, onStoresReset } from './createStore'
import { rememberStudents } from './studentsService'
import { fileToAvatarDataUrl } from '@/utils/image'

const SELECT = `last_read_at, muted, conversation:conversations(id, type, title, created_by, created_at, avatar_url,
  conversation_members(user_id, last_read_at, profile:profiles(${PROFILE_COLUMNS})),
  messages(id, author_id, text, sent_at, attachment_path, attachment_name, attachment_type, attachment_size,
    message_reactions(user_id, emoji)))`

const toMessage = (m, me) => ({
  id: m.id,
  authorId: m.author_id === me ? 'me' : m.author_id,
  text: m.text,
  sentAt: m.sent_at,
  attachment: m.attachment_path ? { path: m.attachment_path, name: m.attachment_name, type: m.attachment_type, size: m.attachment_size } : undefined,
  // [{ emoji, userId }] — хто яку реакцію поставив.
  reactions: (m.message_reactions ?? []).map((r) => ({ emoji: r.emoji, userId: r.user_id })),
})

async function loadConversations(me) {
  let res = await supabase.from('conversation_members').select(SELECT).eq('user_id', me)
  // Поки міграцію з іконками груп не запущено, колонки avatar_url немає: читаємо чати без неї.
  if (res.error?.code === '42703') res = await supabase.from('conversation_members').select(SELECT.replace(' avatar_url,', '')).eq('user_id', me)
  const rows = await run(res)
  return rows
    .filter((r) => r.conversation)
    .map(({ last_read_at, muted, conversation: c }) => {
      rememberStudents(c.conversation_members.map((m) => m.profile))
      const others = c.conversation_members.filter((m) => m.user_id !== me)
      return {
        id: c.id,
        type: c.type,
        title: c.title ?? undefined,
        // Автор групи керує учасниками й назвою.
        ownerId: c.created_by ?? undefined,
        // Іконка групи (публічне фото з bucket «avatars»).
        avatarUrl: c.avatar_url ?? undefined,
        createdAt: c.created_at,
        participantIds: others.map((m) => m.user_id),
        // Коли співрозмовники востаннє читали розмову — для позначки «прочитано».
        readBy: Object.fromEntries(others.map((m) => [m.user_id, m.last_read_at])),
        lastReadAt: last_read_at,
        muted,
        messages: c.messages.map((m) => toMessage(m, me)).sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt)),
      }
    })
}

/** Own message was read by everyone else in the conversation. */
export const isReadByOthers = (c, m) => {
  const times = Object.values(c.readBy ?? {})
  return times.length > 0 && times.every((t) => new Date(t) >= new Date(m.sentAt))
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
    // Реакції інших учасників (свої вже показані одразу).
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_reactions' }, ({ new: r }) => {
      if (r.user_id === userId) return
      store.set((list) => withReaction(list, r.message_id, r.emoji, r.user_id, true))
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'message_reactions' }, ({ old: r }) => {
      if (!r?.message_id || r.user_id === userId) return
      store.set((list) => withReaction(list, r.message_id, r.emoji, r.user_id, false))
    })
    // Мене додали до групи, хтось вийшов або прийшов — перечитуємо список.
    .on('postgres_changes', { event: '*', schema: 'public', table: 'conversation_members' }, ({ eventType, new: m, old }) => {
      if (eventType === 'UPDATE') return
      const row = eventType === 'DELETE' ? old : m
      const known = store.getSnapshot().some((c) => c.id === row?.conversation_id)
      if (row?.user_id === userId || known) store.refresh().catch(() => {})
    })
    // Групу перейменували або змінився її автор.
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversations' }, ({ new: c }) => {
      store.set((list) => list.map((x) => (x.id === c.id ? { ...x, title: c.title ?? undefined, ownerId: c.created_by ?? undefined, avatarUrl: c.avatar_url ?? undefined } : x)))
    })
    // Співрозмовник прочитав розмову — оновлюємо позначки «прочитано».
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'conversation_members' }, ({ new: m }) => {
      if (m.user_id === userId) return
      store.set((list) => list.map((c) => (c.id === m.conversation_id ? { ...c, readBy: { ...c.readBy, [m.user_id]: m.last_read_at } } : c)))
    })
    .subscribe()
  channels.push(channel)
  return store
}

/** Adds or removes one reaction in the store. */
function withReaction(list, messageId, emoji, reactorId, on) {
  return list.map((c) => {
    if (!c.messages.some((m) => m.id === messageId)) return c
    return {
      ...c,
      messages: c.messages.map((m) => {
        if (m.id !== messageId) return m
        const rest = (m.reactions ?? []).filter((r) => !(r.emoji === emoji && r.userId === reactorId))
        return { ...m, reactions: on ? [...rest, { emoji, userId: reactorId }] : rest }
      }),
    }
  })
}

const lastMessage = (c) => c.messages.at(-1)

export const unreadCount = (c) => c.messages.filter((m) => m.authorId !== 'me' && new Date(m.sentAt) > new Date(c.lastReadAt)).length
export const totalUnread = (list) => list.reduce((n, c) => n + (c.muted ? 0 : unreadCount(c)), 0)

/** Most recent activity first. */
const lastActivity = (c) => new Date(lastMessage(c)?.sentAt ?? c.createdAt ?? 0)
export const sortConversations = (list) => [...list].sort((a, b) => lastActivity(b) - lastActivity(a))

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

const CHAT_FILES = 'chat'
export const MAX_ATTACHMENT_MB = 10

/** Sends text and/or a file (photo, document). The message shows at once. */
export async function sendMessage(store, conversationId, text, file) {
  const trimmed = text.trim()
  if (!trimmed && !file) return
  const tempId = `tmp-${crypto.randomUUID()}`
  const now = new Date().toISOString()
  const localAttachment = file && { name: file.name, type: file.type, size: file.size, localUrl: URL.createObjectURL(file) }
  update(store, conversationId, (c) => ({
    ...c,
    lastReadAt: now,
    messages: [...c.messages, { id: tempId, authorId: 'me', text: trimmed, sentAt: now, attachment: localAttachment, sending: true }],
  }))
  try {
    let attachment = {}
    if (file) {
      if (file.size > MAX_ATTACHMENT_MB * 1024 * 1024) throw new Error(`Файл більший за ${MAX_ATTACHMENT_MB} МБ.`)
      const safeName = file.name.replace(/[^\w.-]+/g, '_').slice(-80) || 'file'
      const path = `${conversationId}/${crypto.randomUUID()}-${safeName}`
      const { error } = await supabase.storage.from(CHAT_FILES).upload(path, file, { contentType: file.type || 'application/octet-stream' })
      if (error) throw new Error('Не вдалося завантажити файл.')
      attachment = { attachment_path: path, attachment_name: file.name, attachment_type: file.type || 'application/octet-stream', attachment_size: file.size }
    }
    const row = await run(
      supabase.from('messages').insert({ conversation_id: conversationId, text: trimmed, ...attachment }).select('id, sent_at').single(),
    )
    update(store, conversationId, (c) => ({
      ...c,
      messages: c.messages.map((m) =>
        m.id === tempId
          ? { ...m, id: row.id, sentAt: row.sent_at, sending: false, attachment: file ? { ...localAttachment, path: attachment.attachment_path } : undefined }
          : m,
      ),
    }))
  } catch (err) {
    // Не вдалося надіслати — прибираємо повідомлення, щоб не вводити в оману.
    update(store, conversationId, (c) => ({ ...c, messages: c.messages.filter((m) => m.id !== tempId) }))
    throw err
  }
}

const signedUrls = new Map()

/** Temporary link to a chat file (files are private to the conversation). */
export async function getAttachmentUrl(path, download) {
  const key = `${path}:${download ? 1 : 0}`
  const cached = signedUrls.get(key)
  if (cached && cached.expires > Date.now()) return cached.url
  const { data, error } = await supabase.storage.from(CHAT_FILES).createSignedUrl(path, 3600, download ? { download } : undefined)
  if (error) throw new Error('Файл недоступний.')
  signedUrls.set(key, { url: data.signedUrl, expires: Date.now() + 50 * 60_000 })
  return data.signedUrl
}

/** Opens (or creates) a direct conversation with a student. Returns its id. */
export async function openDirectConversation(store, studentId) {
  const id = await run(supabase.rpc('start_direct_conversation', { p_other_user: studentId }))
  if (!store.getSnapshot().some((c) => c.id === id)) await store.refresh()
  return id
}

// ---------- реакції ----------

export const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥']

/** Puts or removes the current student's reaction. Shows at once, saved in the background. */
export async function toggleReaction(store, conversationId, messageId, emoji) {
  if (String(messageId).startsWith('tmp-')) return
  const me = requireUserId()
  const c = store.getSnapshot().find((x) => x.id === conversationId)
  const m = c?.messages.find((x) => x.id === messageId)
  if (!m) return
  const on = !(m.reactions ?? []).some((r) => r.emoji === emoji && r.userId === me)
  store.set((list) => withReaction(list, messageId, emoji, me, on))
  try {
    if (on) await run(supabase.from('message_reactions').insert({ message_id: messageId, emoji }))
    else await run(supabase.from('message_reactions').delete().eq('message_id', messageId).eq('user_id', me).eq('emoji', emoji))
  } catch (err) {
    store.set((list) => withReaction(list, messageId, emoji, me, !on))
    throw err
  }
}

/** Groups the reactions of one message: [{ emoji, count, mine, userIds }]. */
export function summarizeReactions(reactions = [], me) {
  const byEmoji = new Map()
  for (const r of reactions) {
    const entry = byEmoji.get(r.emoji) ?? { emoji: r.emoji, count: 0, mine: false, userIds: [] }
    entry.count += 1
    entry.userIds.push(r.userId)
    if (r.userId === me) entry.mine = true
    byEmoji.set(r.emoji, entry)
  }
  return [...byEmoji.values()]
}

// ---------- групи ----------

export const MAX_GROUP_MEMBERS = 50

/** Creates a group with a title and members. Returns its id. */
export async function createGroup(store, title, memberIds) {
  const id = await run(supabase.rpc('create_group_conversation', { p_title: title.trim(), p_members: memberIds }))
  await store.refresh()
  return id
}

/** Only the group owner can manage it (the database checks it). */
export async function addGroupMembers(store, conversationId, memberIds) {
  await run(supabase.rpc('add_group_members', { p_conversation: conversationId, p_members: memberIds }))
  await store.refresh()
}

export async function removeGroupMember(store, conversationId, userId) {
  await run(supabase.rpc('remove_group_member', { p_conversation: conversationId, p_user: userId }))
  update(store, conversationId, (c) => ({ ...c, participantIds: c.participantIds.filter((id) => id !== userId) }))
}

export async function renameGroup(store, conversationId, title) {
  await run(supabase.rpc('rename_group', { p_conversation: conversationId, p_title: title.trim() }))
  update(store, conversationId, (c) => ({ ...c, title: title.trim() }))
}

/**
 * Sets the group icon from an image file (cropped to a 256px square), or removes it (file = null).
 * Only the group owner or staff (the database checks it).
 */
export async function setGroupAvatar(store, conversationId, file) {
  const folder = `groups/${conversationId}`
  let url = null
  if (file) {
    const dataUrl = await fileToAvatarDataUrl(file)
    const blob = await (await fetch(dataUrl)).blob()
    const name = `icon-${Date.now()}.jpg`
    const { error } = await supabase.storage.from('avatars').upload(`${folder}/${name}`, blob, { contentType: 'image/jpeg' })
    if (error) throw new Error('Не вдалося завантажити іконку. Змінювати її може лише автор групи.')
    url = supabase.storage.from('avatars').getPublicUrl(`${folder}/${name}`).data.publicUrl
  }
  await run(supabase.rpc('set_group_avatar', { p_conversation: conversationId, p_url: url }))
  // Старі файли іконок більше не потрібні.
  const { data: files } = await supabase.storage.from('avatars').list(folder)
  const keep = url?.split('/').pop()
  const old = (files ?? []).filter((f) => f.name !== keep).map((f) => `${folder}/${f.name}`)
  if (old.length) await supabase.storage.from('avatars').remove(old)
  update(store, conversationId, (c) => ({ ...c, avatarUrl: url ?? undefined }))
}
