import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { usePersistentState } from '@/hooks/usePersistentState'
import { getNotifications } from '@/services/notificationsService'
import { NotificationsContext } from './contexts'

const EMPTY = []

/** Notifications list + read state (read ids persist in localStorage). */
export function NotificationsProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const [readIds, setReadIds] = usePersistentState(`lp:${user?.id ?? 'guest'}:read-notifications`, EMPTY)

  useEffect(() => {
    let active = true
    getNotifications().then((list) => {
      if (!active) return
      setItems(list)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const markRead = useCallback(
    (id) => setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id])),
    [setReadIds],
  )
  const markAllRead = useCallback(() => setReadIds(items.map((n) => n.id)), [items, setReadIds])

  const value = useMemo(() => {
    const list = items.map((n) => ({ ...n, read: readIds.includes(n.id) }))
    return {
      notifications: list,
      important: list.filter((n) => n.important),
      unreadCount: list.filter((n) => !n.read).length,
      loading,
      markRead,
      markAllRead,
    }
  }, [items, readIds, loading, markRead, markAllRead])

  return <NotificationsContext value={value}>{children}</NotificationsContext>
}
