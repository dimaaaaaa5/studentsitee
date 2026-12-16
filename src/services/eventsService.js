import { supabase } from '@/lib/supabase'
import { embeddedCount, run } from './api'
import { getUserId } from './authService'
import { createRemoteStore } from './createStore'

// Кількість учасників повертаємо без поточного студента: сторінки додають його самі,
// коли він натиснув «Я піду» (attendees + 1).
const fromRow = (e, going) => ({
  id: e.id,
  type: e.type,
  title: e.title,
  description: e.description,
  startsAt: e.starts_at,
  location: e.location,
  organizer: e.organizer_name,
  communityId: e.community_id,
  attendees: Math.max(0, embeddedCount(e.event_attendees) - (going.has(e.id) ? 1 : 0)),
  ownerId: e.created_by,
})

async function loadEvents() {
  const [rows, mine] = await Promise.all([
    run(supabase.from('events').select('*, event_attendees(count)').order('starts_at')),
    run(supabase.from('event_attendees').select('event_id').eq('user_id', getUserId())),
  ])
  const going = new Set(mine.map((r) => r.event_id))
  return rows.map((e) => fromRow(e, going))
}

/** All events from the database (loaded once, updated in place). */
export const eventsStore = createRemoteStore(loadEvents)

const byStart = (a, b) => new Date(a.startsAt) - new Date(b.startsAt)

/** Events sorted by start time. */
export const withSharedEvents = (events) => [...events].sort(byStart)

export const allEvents = () => withSharedEvents(eventsStore.getSnapshot())

export async function createEvent(input, user) {
  const row = await run(
    supabase
      .from('events')
      .insert({
        type: input.type,
        title: input.title.trim(),
        description: input.description.trim(),
        starts_at: new Date(`${input.date}T${input.time}`).toISOString(),
        location: input.location.trim(),
        organizer_name: user.fullName,
      })
      .select('*')
      .single(),
  )
  const event = fromRow({ ...row, event_attendees: [{ count: 0 }] }, new Set())
  eventsStore.set((list) => [...list, event])
  return event
}

/** The author or staff can delete an event (the database checks it). Attendees get a notification. */
export async function deleteEvent(id) {
  const deleted = await run(supabase.from('events').delete().eq('id', id).select('id'))
  if (!deleted.length) throw new Error('Видалити цю подію може лише її автор або адміністрація.')
  eventsStore.set((list) => list.filter((e) => e.id !== id))
}

export function filterEvents(list, { q = '', type = 'all', onlyGoing = false, goingIds = [], userId }) {
  const query = q.trim().toLowerCase()
  return list.filter(
    (e) =>
      (type === 'all' || e.type === type) &&
      (!onlyGoing || goingIds.includes(e.id) || (e.ownerId && e.ownerId === userId)) &&
      (!query || [e.title, e.description, e.location, e.organizer].some((f) => f.toLowerCase().includes(query))),
  )
}
