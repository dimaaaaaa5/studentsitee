import { supabase } from '@/lib/supabase'
import { embeddedCount, fullNameOf, run } from './api'
import { getUserId } from './authService'
import { createRemoteStore } from './createStore'
import { eventsStore } from './eventsService'

export const COMMUNITY_SORTS = [
  { value: 'popular', label: 'Популярні' },
  { value: 'name', label: 'За назвою' },
  { value: 'new', label: 'Нові' },
]

const SELECT = '*, community_members(count), admins:community_members(role, profile:profiles(first_name, last_name, email, avatar_url, avatar_tone))'

async function myCommunityIds() {
  const rows = await run(supabase.from('community_members').select('community_id').eq('user_id', getUserId()))
  return new Set(rows.map((r) => r.community_id))
}

// Кількість учасників — без поточного студента (сторінки додають його самі, якщо він приєднався).
const fromRow = (c, mine) => ({
  id: c.id,
  name: c.name,
  category: c.category,
  tone: c.tone,
  members: Math.max(0, embeddedCount(c.community_members) - (mine.has(c.id) ? 1 : 0)),
  description: c.description,
  about: c.about,
  tags: c.tags ?? [],
  schedule: c.schedule ?? undefined,
  location: c.location ?? undefined,
  contact: c.contact ?? undefined,
  admins: (c.admins ?? []).map((a) => fullNameOf(a.profile)),
  foundedYear: c.founded_year ?? new Date(c.created_at).getFullYear(),
})

async function list(query) {
  const [rows, mine] = await Promise.all([run(query.eq('admins.role', 'admin')), myCommunityIds()])
  return rows.map((c) => fromRow(c, mine))
}

export const getCommunities = () => list(supabase.from('communities').select(SELECT).order('name'))

export async function getCommunity(id) {
  const [item] = await list(supabase.from('communities').select(SELECT).eq('id', id)).catch(() => [])
  if (!item) throw new Error('not-found')
  return item
}

/** A student creates a community and becomes its administrator (the database does this). */
export async function createCommunity(input) {
  try {
    const row = await run(
      supabase
        .from('communities')
        .insert({
          name: input.name.trim(),
          category: input.category,
          tone: input.tone,
          description: input.description.trim(),
          about: input.about.trim(),
          tags: input.tags,
          schedule: input.schedule.trim() || null,
          location: input.location.trim() || null,
          contact: input.contact.trim() || null,
          founded_year: new Date().getFullYear(),
        })
        .select('id')
        .single(),
    )
    return row.id
  } catch (err) {
    if (err.code === '23505') throw new Error('Спільнота з такою назвою вже існує.')
    throw err
  }
}

export const getPopularCommunities = async (limit = 3) => (await getCommunities()).sort((a, b) => b.members - a.members).slice(0, limit)

// ---------- posts ----------

/** Posts of the communities the student has opened (loaded per community). */
// Завантажує getCommunityPosts; refresh() нічого не перезаписує.
export const communityPostsStore = createRemoteStore(async () => communityPostsStore.getSnapshot())

async function loadPosts(communityId) {
  const me = getUserId()
  const [rows, admins] = await Promise.all([
    run(
      supabase
        .from('community_posts')
        .select('id, community_id, author_id, text, created_at, author:profiles(first_name, last_name, email, avatar_url, avatar_tone), post_likes(count)')
        .eq('community_id', communityId)
        .order('created_at', { ascending: false })
        .limit(100),
    ),
    run(supabase.from('community_members').select('user_id').eq('community_id', communityId).eq('role', 'admin')),
  ])
  const ids = rows.map((p) => p.id)
  const liked = ids.length ? await run(supabase.from('post_likes').select('post_id').eq('user_id', me).in('post_id', ids)) : []
  const likedIds = new Set(liked.map((l) => l.post_id))
  const adminIds = new Set(admins.map((a) => a.user_id))
  // Вподобання — без поточного студента (картка додає його сама).
  return rows.map((p) => ({
    id: p.id,
    communityId: p.community_id,
    author: fullNameOf(p.author),
    authorAvatarUrl: p.author?.avatar_url,
    authorAvatarTone: p.author?.avatar_tone,
    role: adminIds.has(p.author_id) ? 'Адміністратор' : undefined,
    text: p.text,
    createdAt: p.created_at,
    likes: Math.max(0, embeddedCount(p.post_likes) - (likedIds.has(p.id) ? 1 : 0)),
    comments: 0,
    ownerId: p.author_id,
  }))
}

/** Loads a community's posts into communityPostsStore (the page shows them from there). */
export async function getCommunityPosts(communityId) {
  const posts = await loadPosts(communityId)
  communityPostsStore.set((all) => [...all.filter((p) => p.communityId !== communityId), ...posts])
  return []
}

export async function createCommunityPost({ communityId, author, authorAvatarUrl, authorAvatarTone, text }) {
  const row = await run(supabase.from('community_posts').insert({ community_id: communityId, text: text.trim() }).select('id, author_id, created_at').single())
  const post = { id: row.id, communityId, author, authorAvatarUrl, authorAvatarTone, text: text.trim(), createdAt: row.created_at, likes: 0, comments: 0, ownerId: row.author_id }
  communityPostsStore.set((posts) => [post, ...posts])
  return post
}

export async function deleteCommunityPost(id) {
  const before = communityPostsStore.getSnapshot()
  communityPostsStore.set((posts) => posts.filter((p) => p.id !== id))
  try {
    await run(supabase.from('community_posts').delete().eq('id', id))
  } catch (err) {
    communityPostsStore.set(before)
    throw err
  }
}

// ---------- related ----------

/** Upcoming events organized by the community. */
export async function getCommunityEvents(community) {
  const now = new Date()
  return (await eventsStore.ensure())
    .filter((e) => (e.communityId === community.id || e.organizer === community.name) && new Date(e.startsAt) >= now)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
}

export async function getSimilarCommunities(community, limit = 3) {
  const all = (await getCommunities()).filter((c) => c.id !== community.id)
  return [...all.filter((c) => c.category === community.category), ...all.filter((c) => c.category !== community.category)].slice(0, limit)
}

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
