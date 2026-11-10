import { ANNOUNCEMENTS } from '@/data/announcements'
import { COMMUNITIES } from '@/data/communities'
import { startOfDay } from '@/utils/date'
import { respond } from './api'
import { allEvents } from './eventsService'
import { projectsStore } from './projectsService'
import { RESOURCES } from '@/data/resources'
import { marketStore } from './marketService'
import { LISTINGS } from '@/data/market'
import { PROJECTS } from '@/data/projects'

const allProjects = () => [...projectsStore.getSnapshot(), ...PROJECTS]

// Mock content API. Each function mirrors an endpoint a real backend would expose.

const byDateDesc = (key) => (a, b) => new Date(b[key]) - new Date(a[key])
const byDateAsc = (key) => (a, b) => new Date(a[key]) - new Date(b[key])

export const getLatestAnnouncements = (limit = 3) =>
  respond([...ANNOUNCEMENTS].sort(byDateDesc('publishedAt')).slice(0, limit))

export const getPopularCommunities = (limit = 3) =>
  respond([...COMMUNITIES].sort((a, b) => b.members - a.members).slice(0, limit))

export const getUpcomingEvents = (limit = 4) => {
  const today = startOfDay(new Date())
  return respond(
    allEvents().filter((e) => new Date(e.startsAt) >= today)
      .sort(byDateAsc('startsAt'))
      .slice(0, limit),
  )
}

/** All events (for the calendar widget). */
export const getEvents = () => respond(allEvents())

export const getRecentProjects = (limit = 3) => respond(allProjects().sort(byDateDesc('updatedAt')).slice(0, limit))

const COLLECTIONS = {
  announcement: ANNOUNCEMENTS,
  community: COMMUNITIES,
}

/** Fetch a single item by type + id (used by the preview dialog). */
export async function getItem(type, id) {
  const list = type === 'project' ? allProjects() : type === 'event' ? allEvents() : COLLECTIONS[type]
  const item = list?.find((x) => x.id === id)
  if (!item) throw new Error('Матеріал не знайдено')
  return respond(item, 200)
}

/**
 * Global search across content types. Runs synchronously on mock data
 * so the header search can show results as the user types.
 */
export function searchContent(query, limitPerType = 4) {
  const q = query.trim().toLowerCase()
  if (q.length < 2) return []
  const match = (...fields) => fields.some((f) => f?.toLowerCase().includes(q))

  return [
    {
      type: 'announcement',
      label: 'Оголошення',
      items: ANNOUNCEMENTS.filter((a) => match(a.title, a.excerpt)).map((a) => ({ id: a.id, title: a.title, meta: a.author.name })),
    },
    {
      type: 'event',
      label: 'Події',
      items: allEvents().filter((e) => match(e.title, e.description, e.location)).map((e) => ({ id: e.id, title: e.title, meta: e.location })),
    },
    {
      type: 'community',
      label: 'Спільноти',
      items: COMMUNITIES.filter((c) => match(c.name, c.description, ...c.tags)).map((c) => ({ id: c.id, title: c.name, meta: c.tags.join(' · ') })),
    },
    {
      type: 'project',
      label: 'Проєкти',
      items: allProjects().filter((p) => match(p.title, p.description, ...p.skills)).map((p) => ({ id: p.id, title: p.title, meta: p.skills.join(' · ') })),
    },
    {
      type: 'resource',
      label: 'Навчання',
      items: RESOURCES.filter((r) => match(r.title, r.description, r.author)).map((r) => ({ id: r.id, title: r.title, meta: r.author })),
    },
    {
      type: 'listing',
      label: 'Ринок',
      items: [...marketStore.getSnapshot(), ...LISTINGS]
        .filter((l) => !l.sold && match(l.title, l.description))
        .map((l) => ({ id: l.id, title: l.title, meta: l.seller.name })),
    },
  ]
    .map((group) => ({ ...group, items: group.items.slice(0, limitPerType) }))
    .filter((group) => group.items.length > 0)
}
