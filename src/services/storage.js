// Small JSON wrappers around Web Storage (demo persistence only).
const read = (storage, key, fallback) => {
  try {
    const raw = storage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}
const write = (storage, key, value) => {
  try {
    if (value === undefined) storage.removeItem(key)
    else storage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false // storage full or unavailable
  }
}

export const local = { get: (k, f) => read(localStorage, k, f), set: (k, v) => write(localStorage, k, v) }
export const session = { get: (k, f) => read(sessionStorage, k, f), set: (k, v) => write(sessionStorage, k, v) }
