import { useMemo } from 'react'
import { useMessages } from './useMessages'
import { useNotifications } from './useNotifications'

const NOTIFICATION_SECTIONS = {
  announcement: '/announcements',
  community: '/board',
  deadline: '/events',
  event: '/events',
  project: '/projects',
  system: '/',
}

export function useNavigationBadges() {
  const { notifications } = useNotifications()
  const { unread: unreadMessages } = useMessages()

  return useMemo(() => {
    const badges = { '/messages': unreadMessages }
    for (const notification of notifications) {
      if (notification.read) continue
      const section = NOTIFICATION_SECTIONS[notification.kind]
      if (section) badges[section] = (badges[section] ?? 0) + 1
    }
    return badges
  }, [notifications, unreadMessages])
}
