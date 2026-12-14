/**
 * The current student's participation, stored in the database:
 * events («Я піду»), projects, viewed announcements,
 * saved materials and book reservations.
 */
import { supabase } from '@/lib/supabase'
import { run } from './api'
import { requireUserId } from './authService'

const ids = (rows, key) => rows.map((r) => r[key])

export async function getMyActivity() {
  const me = requireUserId()
  const mine = (table, select) => run(supabase.from(table).select(select).eq('user_id', me))
  const [events, projects, views, saved, reserved] = await Promise.all([
    mine('event_attendees', 'event_id'),
    mine('project_members', 'project_id, project:projects(owner_id)'),
    mine('announcement_views', 'announcement_id'),
    mine('saved_resources', 'resource_id'),
    run(supabase.from('book_reservations').select('resource_id').eq('user_id', me).eq('status', 'active')),
  ])
  return {
    going: ids(events, 'event_id'),
    // Власні проєкти рахуються окремо (за ownerId), тут — лише ті, куди студент приєднався.
    projects: ids(projects.filter((p) => p.project?.owner_id !== me), 'project_id'),
    viewed: ids(views, 'announcement_id'),
    saved: ids(saved, 'resource_id'),
    reserved: ids(reserved, 'resource_id'),
  }
}

// Для кожного виду участі: як додати й прибрати рядок у базі.
const toggles = {
  going: ['event_attendees', 'event_id'],
  projects: ['project_members', 'project_id'],
  saved: ['saved_resources', 'resource_id'],
}

export async function setActivity(kind, id, on) {
  const me = requireUserId()
  if (kind === 'reserved') {
    if (on) return run(supabase.from('book_reservations').insert({ resource_id: id }))
    return run(supabase.from('book_reservations').delete().eq('user_id', me).eq('resource_id', id).eq('status', 'active'))
  }
  const [table, column] = toggles[kind]
  if (on) return run(supabase.from(table).insert({ user_id: me, [column]: id }))
  return run(supabase.from(table).delete().eq('user_id', me).eq(column, id))
}

/** Counts a view once per student (the database ignores repeats). */
export const registerView = (announcementId) => run(supabase.rpc('register_announcement_view', { p_announcement_id: announcementId }))
