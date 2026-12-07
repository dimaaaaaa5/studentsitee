import { EVENTS } from '@/data/events'
import { delay } from './api'
import { createPersistentStore } from './createStore'

/** Events created by the student (persisted locally). */
export const eventsStore = createPersistentStore('lp-user-events', [])

/** Events created by the student + the shared list, sorted by start time. */
export const withSharedEvents = (userEvents) => [...userEvents, ...EVENTS].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))

export const allEvents = () => withSharedEvents(eventsStore.getSnapshot())

export async function createEvent(input, user) {
  await delay(400)
  const event = {
    id: `ue-${crypto.randomUUID().slice(0, 8)}`,
    type: input.type,
    title: input.title.trim(),
    description: input.description.trim(),
    startsAt: new Date(`${input.date}T${input.time}`).toISOString(),
    location: input.location.trim(),
    organizer: user.fullName,
    attendees: 0,
    ownerId: user.id,
  }
  eventsStore.set((list) => [...list, event])
  return event
}

export const deleteMyEvent = (id) => eventsStore.set((list) => list.filter((e) => e.id !== id))

export function filterEvents(list, { q = '', type = 'all', onlyGoing = false, goingIds = [], userId }) {
  const query = q.trim().toLowerCase()
  return list.filter(
    (e) =>
      (type === 'all' || e.type === type) &&
      (!onlyGoing || goingIds.includes(e.id) || (e.ownerId && e.ownerId === userId)) &&
      (!query || [e.title, e.description, e.location, e.organizer].some((f) => f.toLowerCase().includes(query))),
  )
}
