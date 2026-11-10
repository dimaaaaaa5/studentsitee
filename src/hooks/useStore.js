import { useSyncExternalStore } from 'react'

/** Subscribe a component to a store created with createPersistentStore. */
export function useStore(store) {
  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}
