import { supabase } from '@/lib/supabase'
import { fullNameOf, run } from './api'
import { getUserId } from './authService'
import { createRemoteStore } from './createStore'
import { getContentRatings } from './contentRatingsService'

export const PROJECT_SORTS = [
  { value: 'updated', label: 'Нещодавно оновлені' },
  { value: 'new', label: 'Нові' },
  { value: 'team', label: 'Розмір команди' },
]

const SELECT = '*, project_members(user_id, role, joined_at, profile:profiles(first_name, last_name, email, avatar_url, avatar_tone))'

/**
 * members[0] — автор. Поточного студента (якщо він учасник, а не автор) у списку немає:
 * сторінки додають його самі, коли він приєднався.
 */
function fromRow(p, me) {
  const members = [...(p.project_members ?? [])]
    .filter((m) => m.user_id === p.owner_id || m.user_id !== me)
    .sort((a, b) => Number(b.user_id === p.owner_id) - Number(a.user_id === p.owner_id) || new Date(a.joined_at) - new Date(b.joined_at))
    .map((m) => ({ userId: m.user_id, name: fullNameOf(m.profile), role: m.role, avatarUrl: m.profile?.avatar_url, avatarTone: m.profile?.avatar_tone }))
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    details: p.details ?? [],
    status: p.status,
    tone: p.tone,
    skills: p.skills ?? [],
    lookingFor: p.looking_for ?? [],
    members,
    maxMembers: p.max_members,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    ownerId: p.owner_id,
  }
}

async function loadProjects() {
  const rows = await run(supabase.from('projects').select(SELECT).order('updated_at', { ascending: false }))
  const ratings = await getContentRatings('project', rows.map((p) => p.id))
  return rows.map((p) => ({ ...fromRow(p, getUserId()), ...(ratings.get(p.id) ?? {}) }))
}

/** All projects from the database (loaded once, updated in place). */
export const projectsStore = createRemoteStore(loadProjects)

/** Reloads the list (the pages show it from projectsStore). */
export const getProjects = () => projectsStore.refresh()

export async function getProject(id) {
  const list = await projectsStore.ensure()
  const item = list.find((p) => p.id === id)
  if (!item) throw new Error('not-found')
  const ratings = await getContentRatings('project', [id])
  const updated = { ...item, ...(ratings.get(id) ?? {}) }
  projectsStore.set((projects) => projects.map((project) => (project.id === id ? updated : project)))
  return updated
}

export const getRecentProjects = async (limit = 3) => (await projectsStore.ensure()).slice(0, limit)

/** Every skill used across projects, alphabetically — for the skill filter. */
export const getAllSkills = (list) => [...new Set(list.flatMap((p) => p.skills))].sort((a, b) => a.localeCompare(b, 'uk'))

export async function createProject(input) {
  const row = await run(
    supabase
      .from('projects')
      .insert({
        title: input.title.trim(),
        description: input.description.trim(),
        details: input.details
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        status: input.status,
        tone: input.tone,
        skills: input.skills,
        looking_for: input.lookingFor,
        max_members: Number(input.maxMembers),
      })
      .select('id')
      .single(),
  )
  // Автора в команду додає база (тригер), тому перечитуємо список.
  await projectsStore.refresh()
  return getProject(row.id)
}

const COLUMNS = { title: 'title', description: 'description', details: 'details', status: 'status', tone: 'tone', skills: 'skills', lookingFor: 'looking_for', maxMembers: 'max_members' }

/** Only the owner can edit (the database checks it too). */
export async function updateMyProject(id, patch) {
  projectsStore.set((list) => list.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p)))
  const row = Object.fromEntries(Object.entries(patch).filter(([k]) => COLUMNS[k]).map(([k, v]) => [COLUMNS[k], v]))
  try {
    await run(supabase.from('projects').update(row).eq('id', id))
  } catch (err) {
    projectsStore.refresh().catch(() => {})
    throw err
  }
}

export async function deleteMyProject(id) {
  projectsStore.set((list) => list.filter((p) => p.id !== id))
  try {
    await run(supabase.from('projects').delete().eq('id', id))
  } catch (err) {
    projectsStore.refresh().catch(() => {})
    throw err
  }
}

export function filterProjects(list, { q = '', status = 'all', skill = 'all', sort = 'updated', onlyMine = false, memberIds = [], userId }) {
  const query = q.trim().toLowerCase()
  const result = list.filter(
    (p) =>
      (status === 'all' || p.status === status) &&
      (skill === 'all' || p.skills.includes(skill)) &&
      (!onlyMine || (p.ownerId && p.ownerId === userId) || memberIds.includes(p.id)) &&
      (!query || [p.title, p.description, ...p.skills, ...p.lookingFor].some((f) => f.toLowerCase().includes(query))),
  )
  const sorters = {
    updated: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    new: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    team: (a, b) => b.members.length - a.members.length,
  }
  return result.sort(sorters[sort] ?? sorters.updated)
}
