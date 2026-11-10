import { use } from 'react'
import { NotificationsContext } from '@/context/contexts'

export function useNotifications() {
  const ctx = use(NotificationsContext)
  if (!ctx) throw new Error('useNotifications must be used within its provider')
  return ctx
}
