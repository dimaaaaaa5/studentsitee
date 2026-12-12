/**
 * Stores for useSyncExternalStore (see hooks/useStore).
 *
 * createRemoteStore keeps a list loaded from Supabase in memory, so several pages can show
 * the same data and update it instantly (optimistic changes), then reload with refresh().
 */
const remoteStores = new Set()
const resetHooks = new Set()

export function createRemoteStore(load, initial = []) {
  let state = initial
  let status = 'idle' // idle | loading | ready | error
  let pending = null
  let generation = 0
  const listeners = new Set()
  const emit = () => listeners.forEach((l) => l())

  const store = {
    getSnapshot: () => state,
    subscribe(listener) {
      listeners.add(listener)
      if (status === 'idle') store.refresh().catch(() => {})
      return () => listeners.delete(listener)
    },
    /** Local (optimistic) change. */
    set(updater) {
      state = typeof updater === 'function' ? updater(state) : updater
      emit()
    },
    refresh() {
      if (pending) return pending
      const gen = generation
      status = 'loading'
      pending = load()
        .then((data) => {
          if (gen !== generation) return state
          state = data
          status = 'ready'
          emit()
          return data
        })
        .catch((err) => {
          if (gen === generation) status = 'error'
          throw err
        })
        .finally(() => {
          if (gen === generation) pending = null
        })
      return pending
    },
    /** Loaded data (loads once if needed). */
    ensure: () => (status === 'ready' ? Promise.resolve(state) : store.refresh()),
    reset() {
      generation++
      pending = null
      status = 'idle'
      state = initial
      emit()
    },
  }
  remoteStores.add(store)
  return store
}

/** Forget a store created for one account (e.g. its conversations). */
export const dropRemoteStore = (store) => remoteStores.delete(store)

/** Run `fn` when the account changes (logout). */
export const onStoresReset = (fn) => resetHooks.add(fn)

/** Clears every loaded list — called on logout so the next account starts clean. */
export function resetRemoteStores() {
  resetHooks.forEach((fn) => fn())
  remoteStores.forEach((s) => s.reset())
}
