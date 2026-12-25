import { supabase } from '@/lib/supabase'
import { run } from './api'
import { getContentRatings } from './contentRatingsService'

export const ANNOUNCEMENT_SORTS = [
  { value: 'new', label: 'Нові' },
  { value: 'popular', label: 'Популярні' },
  { value: 'old', label: 'Старі' },
]

export const ANNOUNCEMENT_PERIODS = [
  { value: '7', label: '7 днів' },
  { value: '30', label: '30 днів' },
  { value: '365', label: 'Рік' },
  { value: 'all', label: 'Весь час' },
]

export const AUTHOR_TYPES = [
  { value: 'all', label: 'Усі автори' },
  { value: 'official', label: 'Офіційні джерела' },
  { value: 'company', label: 'Компанії' },
]

// Лічильник переглядів у базі вже містить перегляд поточного студента. Сторінки додають
// його самі (views + 1, якщо переглянуто), тому тут повертаємо перегляди без нього.
async function myViewedIds() {
  const rows = await run(supabase.from('announcement_views').select('announcement_id'))
  return new Set(rows.map((r) => r.announcement_id))
}

const fromRow = (a, viewed) => ({
  id: a.id,
  category: a.category,
  title: a.title,
  excerpt: a.excerpt,
  body: a.body ?? [],
  author: { name: a.author_name, role: a.author_role, type: a.author_type },
  location: a.location ?? undefined,
  contact: a.contact ?? undefined,
  deadline: a.deadline ?? undefined,
  pinned: a.pinned,
  views: Math.max(0, a.views - (viewed.has(a.id) ? 1 : 0)),
  publishedAt: a.published_at,
  ownerId: a.created_by ?? undefined,
})

async function list(query) {
  const [rows, viewed] = await Promise.all([run(query), myViewedIds()])
  const ratings = await getContentRatings('announcement', rows.map((a) => a.id))
  return rows.map((a) => ({ ...fromRow(a, viewed), ...(ratings.get(a.id) ?? {}) }))
}

const table = () => supabase.from('announcements').select('*')

export const getAnnouncements = () => list(table().order('published_at', { ascending: false }))

export const getLatestAnnouncements = (limit = 3) => list(table().order('published_at', { ascending: false }).limit(limit))

export async function getAnnouncement(id) {
  const [item] = await list(table().eq('id', id)).catch(() => [])
  if (!item) throw new Error('not-found')
  return item
}

/** Staff (moderator / admin) publish announcements about the university. The database checks the role. */
export async function createAnnouncement(input) {
  const row = await run(
    supabase
      .from('announcements')
      .insert({
        category: input.category,
        title: input.title.trim(),
        excerpt: input.excerpt.trim(),
        body: input.body
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        location: input.location.trim() || null,
        contact: input.contact.trim() || null,
        deadline: input.deadline ? new Date(`${input.deadline}T23:59`).toISOString() : null,
        author_name: input.authorName.trim(),
        author_role: input.authorRole.trim(),
        author_type: input.authorType,
        pinned: input.pinned,
      })
      .select('id')
      .single(),
  )
  return row.id
}

/** Staff only (the database checks the role). */
export const deleteAnnouncement = (id) => run(supabase.from('announcements').delete().eq('id', id))

/** Same-category announcements, newest first. */
export const getRelatedAnnouncements = (item, limit = 3) =>
  list(table().eq('category', item.category).neq('id', item.id).order('published_at', { ascending: false }).limit(limit))

/**
 * Pure client-side filtering + sorting.
 * Pinned announcements stay on top when sorting by "new".
 */
export function filterAnnouncements(list, { q = '', category = 'all', sort = 'new', period = 'all', authorType = 'all', pinnedOnly = false }) {
  const query = q.trim().toLowerCase()
  const since = period === 'all' ? 0 : Date.now() - Number(period) * 86_400_000

  const result = list.filter(
    (a) =>
      (category === 'all' || a.category === category) &&
      (authorType === 'all' || a.author.type === authorType) &&
      (!pinnedOnly || a.pinned) &&
      new Date(a.publishedAt).getTime() >= since &&
      (!query || [a.title, a.excerpt, a.author.name].some((f) => f.toLowerCase().includes(query))),
  )

  const byDate = (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt)
  const sorters = {
    new: (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || byDate(a, b),
    old: (a, b) => -byDate(a, b),
    popular: (a, b) => b.views - a.views,
  }
  return result.sort(sorters[sort] ?? sorters.new)
}
