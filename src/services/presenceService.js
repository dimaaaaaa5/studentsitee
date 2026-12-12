/**
 * «В мережі»: хто зараз відкрив сайт (Supabase Realtime Presence).
 * Нічого не зберігається в базі — статус зникає, щойно студент закрив вкладку.
 */
import { supabase } from '@/lib/supabase'

let channel = null
let online = new Set()
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export const onlineStore = {
  getSnapshot: () => online,
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function startPresence(userId) {
  stopPresence()
  channel = supabase.channel('online', { config: { presence: { key: userId } } })
  channel
    .on('presence', { event: 'sync' }, () => {
      online = new Set(Object.keys(channel.presenceState()))
      emit()
    })
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') channel.track({ at: new Date().toISOString() })
    })
}

export function stopPresence() {
  if (channel) supabase.removeChannel(channel)
  channel = null
  online = new Set()
  emit()
}
