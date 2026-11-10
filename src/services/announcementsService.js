import { ANNOUNCEMENTS } from '@/data/announcements'
import { respond } from './api'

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
  { value: 'student', label: 'Студенти' },
]

export const getAnnouncements = () => respond(ANNOUNCEMENTS)

export async function getAnnouncement(id) {
  const item = ANNOUNCEMENTS.find((a) => a.id === id)
  if (!item) throw new Error('not-found')
  return respond(item, 250)
}

/** Same-category announcements, newest first. */
export const getRelatedAnnouncements = (item, limit = 3) =>
  respond(
    ANNOUNCEMENTS.filter((a) => a.category === item.category && a.id !== item.id)
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .slice(0, limit),
    200,
  )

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
