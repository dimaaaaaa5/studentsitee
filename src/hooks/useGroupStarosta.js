import { useEffect, useSyncExternalStore } from 'react'
import { getGroupStarosta, setGroupStarosta } from '@/services/anonymousService'

// Староста кожної групи: conversationId -> userId | null. Спільний для чату й панелі «Про групу».
const starostas = new Map()
const loading = new Set()
const listeners = new Set()
let version = 0
const emit = () => {
  version += 1
  listeners.forEach((l) => l())
}
const subscribe = (l) => (listeners.add(l), () => listeners.delete(l))

function load(conversationId) {
  if (starostas.has(conversationId) || loading.has(conversationId)) return
  loading.add(conversationId)
  getGroupStarosta(conversationId)
    .then((id) => starostas.set(conversationId, id))
    .catch(() => {})
    .finally(() => {
      loading.delete(conversationId)
      emit()
    })
}

/** Id старости групи (або null) — оновлюється одразу після призначення. */
export function useGroupStarosta(conversationId) {
  useSyncExternalStore(subscribe, () => version)
  useEffect(() => {
    if (conversationId) load(conversationId)
  }, [conversationId])
  return starostas.get(conversationId) ?? null
}

export async function chooseGroupStarosta(conversationId, userId) {
  await setGroupStarosta(conversationId, userId)
  starostas.set(conversationId, userId)
  emit()
}
