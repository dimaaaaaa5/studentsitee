import { getAnonStore } from '@/services/anonymousService'
import { useAuth } from './useAuth'
import { useStore } from './useStore'

/** Anonymous-chat state of the signed-in account: { store, alias, conversations }. */
export function useAnonChat() {
  const { user } = useAuth()
  const store = getAnonStore(user.id)
  const state = useStore(store)
  return { store, ...state }
}
