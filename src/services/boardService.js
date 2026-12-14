/** Студ-дошка — table board_posts. */
import { supabase } from '@/lib/supabase'
import { fullNameOf, run } from './api'

const SELECT = '*, author:profiles(id, first_name, last_name, email, avatar_url, avatar_tone, blocked_at)'

const fromRow = (p) => ({
  id: p.id,
  category: p.category,
  title: p.title,
  text: p.text,
  schedule: p.schedule ?? undefined,
  location: p.location ?? undefined,
  contact: p.contact ?? undefined,
  createdAt: p.created_at,
  ownerId: p.author_id,
  author: {
    name: fullNameOf(p.author),
    avatarUrl: p.author?.avatar_url,
    avatarTone: p.author?.avatar_tone,
    blocked: Boolean(p.author?.blocked_at),
  },
})

/** Newest first. Posts of blocked students are hidden. */
export async function getBoardPosts() {
  const rows = await run(supabase.from('board_posts').select(SELECT).order('created_at', { ascending: false }).limit(200))
  return rows.map(fromRow).filter((p) => !p.author.blocked)
}

export async function createBoardPost(input) {
  const row = await run(
    supabase
      .from('board_posts')
      .insert({
        category: input.category,
        title: input.title.trim(),
        text: input.text.trim(),
        schedule: input.schedule.trim() || null,
        location: input.location.trim() || null,
        contact: input.contact.trim() || null,
      })
      .select(SELECT)
      .single(),
  )
  return fromRow(row)
}

/** The author or staff (the database checks it). */
export const deleteBoardPost = (id) => run(supabase.from('board_posts').delete().eq('id', id))

export function filterBoardPosts(list, { q = '', category = 'all', mine = false, userId }) {
  const query = q.trim().toLowerCase()
  return list.filter(
    (p) =>
      (category === 'all' || p.category === category) &&
      (!mine || p.ownerId === userId) &&
      (!query || [p.title, p.text, p.location, p.author.name].some((f) => f?.toLowerCase().includes(query))),
  )
}
