import { PROJECTS } from '@/data/projects'
import { delay, respond } from './api'
import { createPersistentStore } from './createStore'

/** Projects created by the student (persisted locally), shown before the seed data. */
export const projectsStore = createPersistentStore('lp-user-projects', [])

const allProjects = () => [...projectsStore.getSnapshot(), ...PROJECTS]

export const PROJECT_SORTS = [
  { value: 'updated', label: 'Нещодавно оновлені' },
  { value: 'new', label: 'Нові' },
  { value: 'team', label: 'Розмір команди' },
]

export const getProjects = () => respond(allProjects())

export async function getProject(id) {
  const item = allProjects().find((p) => p.id === id)
  if (!item) throw new Error('not-found')
  return respond(item, 250)
}

/** Every skill used across projects, alphabetically — for the skill filter. */
export const getAllSkills = (list) => [...new Set(list.flatMap((p) => p.skills))].sort((a, b) => a.localeCompare(b, 'uk'))

export async function createProject(input, user) {
  await delay(500)
  const now = new Date().toISOString()
  const project = {
    id: `up-${crypto.randomUUID().slice(0, 8)}`,
    title: input.title.trim(),
    description: input.description.trim(),
    details: input.details
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean),
    status: input.status,
    tone: input.tone,
    skills: input.skills,
    lookingFor: input.lookingFor,
    members: [{ userId: user.id, name: user.fullName, role: 'Автор проєкту' }],
    maxMembers: Number(input.maxMembers),
    createdAt: now,
    updatedAt: now,
    ownerId: user.id,
  }
  projectsStore.set((list) => [project, ...list])
  return project
}

/** Only the owner's projects can be edited (the UI checks ownerId; a backend would enforce it). */
export function updateMyProject(id, patch) {
  projectsStore.set((list) => list.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p)))
}

export function deleteMyProject(id) {
  projectsStore.set((list) => list.filter((p) => p.id !== id))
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
