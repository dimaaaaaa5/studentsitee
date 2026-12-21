/** Скарги на оголошення, проєкти та події (читає лише адміністрація). */
import { supabase } from '@/lib/supabase'
import { fullNameOf, run } from './api'

export const REPORT_REASONS = {
  spam: 'Спам',
  scam: 'Шахрайство',
  inappropriate: 'Неприйнятний вміст',
  other: 'Інше',
}

export const REPORT_REASON_OPTIONS = Object.entries(REPORT_REASONS).map(([value, label]) => ({ value, label }))

export const REPORT_TARGETS = { post: 'оголошення', project: 'проєкт', event: 'подію' }

const PROFILE = 'profiles(id, first_name, last_name, email)'
const SELECT = `*, reporter:${PROFILE},
  post:board_posts(id, title, text, author_id, author:${PROFILE}),
  project:projects(id, title, text:description, author_id:owner_id, author:profiles!projects_owner_id_fkey(id, first_name, last_name, email)),
  event:events(id, title, text:description, author_id:created_by, author:profiles!events_created_by_fkey(id, first_name, last_name, email))`

function fromRow(r) {
  const kind = r.project_id ? 'project' : r.event_id ? 'event' : 'post'
  const item = r[kind]
  return {
    id: r.id,
    reason: r.reason,
    description: r.description,
    status: r.status,
    createdAt: r.created_at,
    reporter: { id: r.reporter_id, name: fullNameOf(r.reporter) },
    kind,
    target: item ? { id: item.id, title: item.title, text: item.text, ownerId: item.author_id, authorName: fullNameOf(item.author) } : null,
  }
}

/** Студент скаржиться на оголошення. Повторна скарга дає помилку з code 23505. */
export const createReport = ({ kind, id, reason, description }) =>
  run(supabase.from('reports').insert({ [`${kind}_id`]: id, reason, description: description.trim() }))

/** Для адміністрації: скарги з потрібним статусом, нові зверху. */
export async function getReports(status = 'new') {
  const rows = await run(supabase.from('reports').select(SELECT).eq('status', status).order('created_at', { ascending: false }).limit(200))
  return rows.map(fromRow)
}

export const setReportStatus = (id, status) => run(supabase.from('reports').update({ status }).eq('id', id).select('id').single())
