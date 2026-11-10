import { COMMUNITIES } from '@/data/communities'
import { COMMUNITY_POSTS } from '@/data/communityPosts'
import { EVENTS } from '@/data/events'
import { respond } from './api'
import { createPersistentStore } from './createStore'

/** Posts written by the student (persisted locally). */
export const communityPostsStore = createPersistentStore('lp-community-posts', [])

export const COMMUNITY_SORTS = [
  { value: 'popular', label: 'Популярні' },
  { value: 'name', label: 'За назвою' },
  { value: 'new', label: 'Нові' },
]

export const getCommunities = () => respond(COMMUNITIES)

export async function getCommunity(id) {
  const item = COMMUNITIES.find((c) => c.id === id)
  if (!item) throw new Error('not-found')
  return respond(item, 250)
}

/** Seed posts for a community (user posts are merged in the UI from the store). */
export const getCommunityPosts = (communityId) =>
  respond(COMMUNITY_POSTS.filter((p) => p.communityId === communityId), 300)

/** Upcoming events organized by the community. */
export const getCommunityEvents = (community) =>
  respond(
    EVENTS.filter((e) => e.organizer === community.name && new Date(e.startsAt) >= new Date()).sort(
      (a, b) => new Date(a.startsAt) - new Date(b.startsAt),
    ),
    200,
  )

export const getSimilarCommunities = (community, limit = 3) =>
  respond(
    COMMUNITIES.filter((c) => c.id !== community.id && c.category === community.category)
      .concat(COMMUNITIES.filter((c) => c.id !== community.id && c.category !== community.category))
      .slice(0, limit),
    200,
  )

export function createCommunityPost({ communityId, author, ownerId, text }) {
  const post = {
    id: `up-${crypto.randomUUID()}`,
    communityId,
    author,
    text: text.trim(),
    createdAt: new Date().toISOString(),
    likes: 0,
    comments: 0,
    ownerId,
  }
  communityPostsStore.set((posts) => [post, ...posts])
  return post
}

export const deleteCommunityPost = (id) => communityPostsStore.set((posts) => posts.filter((p) => p.id !== id))

export function filterCommunities(list, { q = '', category = 'all', sort = 'popular', onlyJoined = false, joinedIds = [] }) {
  const query = q.trim().toLowerCase()
  const result = list.filter(
    (c) =>
      (category === 'all' || c.category === category) &&
      (!onlyJoined || joinedIds.includes(c.id)) &&
      (!query || [c.name, c.description, ...c.tags].some((f) => f.toLowerCase().includes(query))),
  )
  const sorters = {
    popular: (a, b) => b.members - a.members,
    name: (a, b) => a.name.localeCompare(b.name, 'uk'),
    new: (a, b) => b.foundedYear - a.foundedYear,
  }
  return result.sort(sorters[sort] ?? sorters.popular)
}
