import { supabase } from '@/lib/supabase'
import { startOfDay } from '@/utils/date'
import { getAnnouncement } from './announcementsService'
import { run, searchPattern } from './api'
import { getCommunity } from './communitiesService'
import { eventsStore, withSharedEvents } from './eventsService'
import { projectsStore } from './projectsService'

// Дані для головної сторінки, перегляду в діалозі та пошуку в шапці.
export { getLatestAnnouncements } from './announcementsService'
export { getPopularCommunities } from './communitiesService'
export { getRecentProjects } from './projectsService'

export async function getUpcomingEvents(limit = 4) {
  const today = startOfDay(new Date())
  return withSharedEvents(await eventsStore.ensure())
    .filter((e) => new Date(e.startsAt) >= today)
    .slice(0, limit)
}

/** All events (for the calendar widget). */
export const getEvents = async () => withSharedEvents(await eventsStore.ensure())

/** «Популярні теми» на головній — з’являться, коли буде звідки їх рахувати. */
export const getPopularTopics = async () => []

/** Fetch a single item by type + id (used by the preview dialog). */
export async function getItem(type, id) {
  if (type === 'announcement') return getAnnouncement(id)
  if (type === 'community') return getCommunity(id)
  const store = type === 'project' ? projectsStore : type === 'event' ? eventsStore : null
  const item = store && (await store.ensure()).find((x) => x.id === id)
  if (!item) throw new Error('Матеріал не знайдено')
  return item
}

/** Global search across content types (header search). */
export async function searchContent(query, limitPerType = 4) {
  const q = query.trim()
  if (q.length < 2) return []
  const p = searchPattern(q)
  const lower = q.toLowerCase()
  const match = (...fields) => fields.some((f) => f?.toLowerCase().includes(lower))
  const find = (table, columns, select) => run(supabase.from(table).select(select).or(columns.map((c) => `${c}.ilike.${p}`).join(',')).limit(limitPerType))

  const [announcements, communities, resources, events, projects] = await Promise.all([
    find('announcements', ['title', 'excerpt'], 'id, title, author_name'),
    find('communities', ['name', 'description'], 'id, name, tags'),
    find('resources', ['title', 'description', 'author'], 'id, title, author'),
    eventsStore.ensure(),
    projectsStore.ensure(),
  ])

  return [
    { type: 'announcement', label: 'Оголошення', items: announcements.map((a) => ({ id: a.id, title: a.title, meta: a.author_name })) },
    {
      type: 'event',
      label: 'Події',
      items: events.filter((e) => match(e.title, e.description, e.location)).map((e) => ({ id: e.id, title: e.title, meta: e.location })),
    },
    { type: 'community', label: 'Спільноти', items: communities.map((c) => ({ id: c.id, title: c.name, meta: (c.tags ?? []).join(' · ') })) },
    {
      type: 'project',
      label: 'Проєкти',
      items: projects.filter((x) => match(x.title, x.description, ...x.skills)).map((x) => ({ id: x.id, title: x.title, meta: x.skills.join(' · ') })),
    },
    { type: 'resource', label: 'Навчання', items: resources.map((r) => ({ id: r.id, title: r.title, meta: r.author })) },
  ]
    .map((group) => ({ ...group, items: group.items.slice(0, limitPerType) }))
    .filter((group) => group.items.length > 0)
}
