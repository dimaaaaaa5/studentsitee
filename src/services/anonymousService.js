/**
 * Anonymous chat — local demo.
 * The student talks under a pseudonym; partners are simulated. In a real system the server
 * would match two students and relay messages without ever sending names, e-mails or
 * profile data to the other side — the UI below already only shows pseudonyms.
 */
import { ALIAS_NAMES, ALIAS_TONES, ANON_REPLIES, ANON_TOPICS } from '@/data/anonymous'
import { createPersistentStore } from './createStore'

const pick = (list) => list[Math.floor(Math.random() * list.length)]
const newId = () => crypto.randomUUID()

export function createAlias(except) {
  let name
  do name = pick(ALIAS_NAMES)
  while (name === except && ALIAS_NAMES.length > 1)
  return { name, tag: String(1000 + Math.floor(Math.random() * 9000)), tone: pick(ALIAS_TONES) }
}

export const aliasLabel = (alias) => `${alias.name} #${alias.tag}`

const stores = new Map()

function seed() {
  const me = createAlias()
  const partner = createAlias(me.name)
  const t = (min) => new Date(Date.now() - min * 60_000).toISOString()
  return {
    alias: me,
    conversations: [
      {
        id: newId(),
        topic: 'random',
        partner,
        startedAt: t(15),
        endedAt: null,
        messages: [
          { id: newId(), mine: false, text: 'Привіт! Ти з ІКНІ?', sentAt: t(14) },
          { id: newId(), mine: true, text: 'Привіт! Ні, з ІТРЕ. А ти?', sentAt: t(12) },
          { id: newId(), mine: false, text: 'Я з ІКНІ, 1 курс', sentAt: t(11) },
        ],
      },
    ],
  }
}

export function getAnonStore(userId) {
  if (!stores.has(userId)) stores.set(userId, createPersistentStore(`lp:${userId}:anonymous`, seed()))
  return stores.get(userId)
}

const updateConv = (store, id, fn) => store.set((s) => ({ ...s, conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)) }))

/** Starts a new anonymous conversation; `onMatched` fires after a short simulated search. */
export function startConversation(store, topic, onMatched) {
  const { alias } = store.getSnapshot()
  setTimeout(() => {
    const conv = {
      id: newId(),
      topic,
      partner: createAlias(alias.name),
      startedAt: new Date().toISOString(),
      endedAt: null,
      messages: [{ id: newId(), mine: false, text: ANON_TOPICS[topic].opener, sentAt: new Date().toISOString() }],
    }
    store.set((s) => ({ ...s, conversations: [conv, ...s.conversations] }))
    onMatched?.(conv.id)
  }, 1500)
}

export function sendAnonMessage(store, id, text, { onTyping } = {}) {
  const trimmed = text.trim()
  const conv = store.getSnapshot().conversations.find((c) => c.id === id)
  if (!trimmed || !conv || conv.endedAt) return
  updateConv(store, id, (c) => ({ ...c, messages: [...c.messages, { id: newId(), mine: true, text: trimmed, sentAt: new Date().toISOString() }] }))
  onTyping?.(true)
  setTimeout(() => {
    const current = store.getSnapshot().conversations.find((c) => c.id === id)
    if (current && !current.endedAt) {
      updateConv(store, id, (c) => ({ ...c, messages: [...c.messages, { id: newId(), mine: false, text: pick(ANON_REPLIES[c.topic]), sentAt: new Date().toISOString() }] }))
    }
    onTyping?.(false)
  }, 1400 + Math.random() * 1000)
}

export const endConversation = (store, id) => updateConv(store, id, (c) => ({ ...c, endedAt: new Date().toISOString() }))
export const deleteAnonConversation = (store, id) => store.set((s) => ({ ...s, conversations: s.conversations.filter((c) => c.id !== id) }))
export const clearAnonHistory = (store) => store.set((s) => ({ ...s, conversations: [] }))
export const changeAlias = (store) => store.set((s) => ({ ...s, alias: createAlias(s.alias.name) }))
