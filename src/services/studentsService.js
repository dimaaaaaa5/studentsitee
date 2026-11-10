import { STUDENTS } from '@/data/students'
import { respond } from './api'

// Mock student directory. A backend would expose GET /students/:id and /students?q=.
export async function getStudent(id) {
  const s = STUDENTS.find((x) => x.id === id)
  if (!s) throw new Error('not-found')
  return respond({ ...s, fullName: `${s.firstName} ${s.lastName}` }, 250)
}

export function searchStudents(q) {
  const query = q.trim().toLowerCase()
  return STUDENTS.filter((s) => !query || `${s.firstName} ${s.lastName} ${s.specialty}`.toLowerCase().includes(query)).map((s) => ({
    ...s,
    fullName: `${s.firstName} ${s.lastName}`,
  }))
}
