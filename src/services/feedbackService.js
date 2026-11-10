import { delay } from './api'

const KEY = 'lp-feedback'

/** Mock "Відгуки та ідеї" submission — stored locally until a backend exists. */
export async function submitFeedback(text) {
  await delay(500)
  const entry = { id: crypto.randomUUID(), text, createdAt: new Date().toISOString() }
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    localStorage.setItem(KEY, JSON.stringify([entry, ...list]))
  } catch {
    /* ignore storage errors in the mock */
  }
  return entry
}
