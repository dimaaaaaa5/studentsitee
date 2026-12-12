import { findStudent } from '@/services/studentsService'

/** Display info for a conversation (title, avatar source, online state). */
export function describeConversation(c, online = new Set()) {
  if (c.type === 'group') {
    const members = c.participantIds.map(findStudent).filter(Boolean)
    const onlineCount = members.filter((m) => online.has(m.id)).length
    return { title: c.title, members, isGroup: true, subtitle: `${members.length + 1} учасники${onlineCount ? ` · ${onlineCount} в мережі` : ''}` }
  }
  const s = findStudent(c.participantIds[0])
  const isOnline = Boolean(s && online.has(s.id))
  return {
    title: s ? s.fullName : 'Студент',
    student: s ? { ...s, online: isOnline } : undefined,
    members: s ? [s] : [],
    isGroup: false,
    subtitle: isOnline ? 'в мережі' : 'не в мережі',
  }
}

export const authorName = (id) => {
  return findStudent(id)?.fullName ?? ''
}

/** Short text for the conversation list: the message or what was attached. */
export function messagePreview(m) {
  if (!m) return ''
  if (m.text) return m.text
  if (m.attachment?.type?.startsWith('image/')) return '📷 Фото'
  return m.attachment ? `📎 ${m.attachment.name}` : ''
}
