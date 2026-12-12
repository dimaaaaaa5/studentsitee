import { nameFromEmail } from '@/utils/names'

/** Throws a readable Error when a Supabase query fails, otherwise returns its data. */
export async function run(query) {
  const { data, error } = await query
  if (error) throw toError(error)
  return data
}

// Повідомлення з тригерів бази («Команда укомплектована») вже українською — показуємо як є.
export function toError(error) {
  const e = new Error(/[а-яіїєґ]/i.test(error.message ?? '') ? error.message : 'Не вдалося виконати дію. Спробуйте ще раз.')
  e.code = error.code
  e.cause = error
  return e
}

/** Text for an ilike search: drop characters that have a meaning in PostgREST filters. */
export const searchPattern = (q) => `%${q.trim().replace(/[%_,()*:."'\\]/g, ' ')}%`

/** Count from an embedded `table(count)` select. */
export const embeddedCount = (rel) => rel?.[0]?.count ?? 0

/** Full name from a profiles row; empty names are taken from the corporate e-mail. */
export function fullNameOf(p) {
  if (!p) return 'Студент'
  const fromEmail = p.email ? nameFromEmail(p.email) : { firstName: '', lastName: '' }
  return `${p.first_name || fromEmail.firstName} ${p.last_name || fromEmail.lastName}`.trim() || 'Студент'
}
