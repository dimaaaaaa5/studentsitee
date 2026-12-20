/** Скарги на оголошення Студ-дошки — table reports (читає лише адміністрація). */
import { supabase } from '@/lib/supabase'
import { fullNameOf, run } from './api'

export const REPORT_REASONS = {
  spam: 'Спам',
  scam: 'Шахрайство',
  inappropriate: 'Неприйнятний вміст',
  other: 'Інше',
}

export const REPORT_REASON_OPTIONS = Object.entries(REPORT_REASONS).map(([value, label]) => ({ value, label }))

const SELECT =
  '*, reporter:profiles(id, first_name, last_name, email), post:board_posts(id, title, text, author_id, author:profiles(id, first_name, last_name, email))'

const fromRow = (r) => ({
  id: r.id,
  reason: r.reason,
  description: r.description,
  status: r.status,
  createdAt: r.created_at,
  reporter: { id: r.reporter_id, name: fullNameOf(r.reporter) },
  post: r.post
    ? { id: r.post.id, title: r.post.title, text: r.post.text, ownerId: r.post.author_id, authorName: fullNameOf(r.post.author) }
    : null,
})

/** Студент скаржиться на оголошення. Повторна скарга дає помилку з code 23505. */
export const createReport = ({ postId, reason, description }) =>
  run(supabase.from('reports').insert({ post_id: postId, reason, description: description.trim() }))

/** Для адміністрації: скарги з потрібним статусом, нові зверху. */
export async function getReports(status = 'new') {
  const rows = await run(supabase.from('reports').select(SELECT).eq('status', status).order('created_at', { ascending: false }).limit(200))
  return rows.map(fromRow)
}

export const setReportStatus = (id, status) => run(supabase.from('reports').update({ status }).eq('id', id))