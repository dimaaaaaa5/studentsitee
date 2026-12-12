import { supabase } from '@/lib/supabase'
import { run } from './api'
import { getUserId } from './authService'

const fromRow = (n) => ({
  id: n.id,
  kind: n.kind,
  important: n.important,
  title: n.title,
  text: n.text,
  createdAt: n.created_at,
  target: n.target_type && n.target_id ? { type: n.target_type, id: n.target_id } : undefined,
  read: Boolean(n.read_at),
})

/** The student's notifications, newest first. */
export const getNotifications = async () =>
  (await run(supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(100))).map(fromRow)

export const markNotificationsRead = (ids) =>
  ids.length ? run(supabase.from('notifications').update({ read_at: new Date().toISOString() }).in('id', ids).is('read_at', null)) : Promise.resolve()

/** New notifications arrive live (Supabase Realtime). Returns an unsubscribe function. */
export function subscribeToNotifications(onNew) {
  const channel = supabase
    .channel(`notifications:${getUserId()}`)
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${getUserId()}` }, (payload) => onNew(fromRow(payload.new)))
    .subscribe()
  return () => supabase.removeChannel(channel)
}
