/**
 * Minimal external store persisted to localStorage, for use with useSyncExternalStore.
 * Holds data the student creates (projects, posts) until a backend exists.
 */
export function createPersistentStore(key, initial) {
  let state = initial
  try {
    const raw = localStorage.getItem(key)
    if (raw) state = JSON.parse(raw)
  } catch {
    /* corrupted or unavailable storage — start fresh */
  }
  const listeners = new Set()

  return {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    set(updater) {
      state = typeof updater === 'function' ? updater(state) : updater
      try {
        localStorage.setItem(key, JSON.stringify(state))
      } catch {
        /* ignore */
      }
      listeners.forEach((l) => l())
    },
  }
}
