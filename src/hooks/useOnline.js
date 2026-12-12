import { useSyncExternalStore } from 'react'
import { onlineStore } from '@/services/presenceService'

/** Set of user ids that are on the site right now. */
export const useOnlineIds = () => useSyncExternalStore(onlineStore.subscribe, onlineStore.getSnapshot)

/** Whether a student is on the site right now. */
export function useOnline(userId) {
  return useOnlineIds().has(userId)
}
