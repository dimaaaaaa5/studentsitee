import { getStudent } from '@/data/students'

/** Display info for a conversation (title, avatar source, online state). */
export function describeConversation(c) {
  if (c.type === 'group') {
    const members = c.participantIds.map(getStudent).filter(Boolean)
    return { title: c.title, members, isGroup: true, subtitle: `${members.length + 1} учасники` }
  }
  const s = getStudent(c.participantIds[0])
  return {
    title: s ? `${s.firstName} ${s.lastName}` : 'Студент',
    student: s,
    members: s ? [s] : [],
    isGroup: false,
    subtitle: s?.online ? 'в мережі' : 'не в мережі',
  }
}

export const authorName = (id) => {
  const s = getStudent(id)
  return s ? `${s.firstName} ${s.lastName}` : ''
}
