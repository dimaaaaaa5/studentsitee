import { supabase } from '@/lib/supabase'
import { run, searchPattern } from './api'
import { getUserId, PROFILE_COLUMNS, toProfile } from './authService'

// Профілі, які вже завантажено (для заголовків чатів і авторів повідомлень).
const cache = new Map()

/** Remember profiles loaded elsewhere (e.g. with conversations). */
export function rememberStudents(rows) {
  for (const row of rows) if (row) cache.set(row.id, { ...toProfile(row), online: false })
}

export async function getStudent(id) {
  const rows = await run(supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', id)).catch(() => [])
  if (!rows[0]) throw new Error('not-found')
  rememberStudents(rows)
  return cache.get(id)
}

/** Synchronous lookup from the profiles already loaded. */
export const findStudent = (id) => cache.get(id)

/** Students by name or specialty (without the current student). */
export async function searchStudents(q) {
  let query = supabase.from('profiles').select(PROFILE_COLUMNS).neq('id', getUserId()).order('last_name').limit(20)
  if (q.trim()) {
    const p = searchPattern(q)
    query = query.or(`first_name.ilike.${p},last_name.ilike.${p},specialty.ilike.${p}`)
  }
  const rows = await run(query)
  rememberStudents(rows)
  return rows.map((r) => cache.get(r.id))
}
