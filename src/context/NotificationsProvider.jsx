import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { getNotifications, markNotificationsRead, subscribeToNotifications } from '@/services/notificationsService'
import { NotificationsContext } from './contexts'

/** The student's notifications from the database; new ones arrive live. */
export function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  const [state, setState] = useState({ userId: null, items: [] })
  const loading = Boolean(userId) && state.userId !== userId
  const items = useMemo(() => (state.userId === userId ? state.items : []), [state, userId])

  useEffect(() => {
    if (!userId) return
    let active = true
    getNotifications()
      .then((list) => active && setState({ userId, items: list }))
      .catch((err) => {
        console.error(err)
        if (active) setState({ userId, items: [] })
      })
    const unsubscribe = subscribeToNotifications((n) => setState((s) => (s.userId === userId ? { ...s, items: [n, ...s.items] } : s)))
    return () => {
      active = false
      unsubscribe()
    }
  }, [userId])

  const markIds = useCallback((ids) => {
    if (!ids.length) return
    setState((s) => ({ ...s, items: s.items.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)) }))
    markNotificationsRead(ids).catch((err) => console.error(err))
  }, [])

  const markRead = useCallback((id) => markIds([id]), [markIds])
  const markTargetRead = useCallback(
    (type, id) => markIds(items.filter((n) => !n.read && n.target?.type === type && n.target.id === id).map((n) => n.id)),
    [items, markIds],
  )
  const markAllRead = useCallback(() => markIds(items.filter((n) => !n.read).map((n) => n.id)), [items, markIds])

  const value = useMemo(
    () => ({
      notifications: items,
      important: items.filter((n) => n.important),
      unreadCount: items.filter((n) => !n.read).length,
      loading,
      markRead,
      markTargetRead,
      markAllRead,
    }),
    [items, loading, markRead, markTargetRead, markAllRead],
  )

  return <NotificationsContext value={value}>{children}</NotificationsContext>
}
