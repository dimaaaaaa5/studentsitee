import { findStudent } from '@/services/studentsService'
import { plural } from '@/utils/format'

/** Display info for a conversation (title, avatar source, online state). */
export function describeConversation(c, online = new Set()) {
  if (c.type === 'group') {
    const members = c.participantIds.map(findStudent).filter(Boolean)
    const onlineCount = members.filter((m) => online.has(m.id)).length
    const count = members.length + 1
    return {
      title: c.title,
      avatarUrl: c.avatarUrl,
      members,
      isGroup: true,
      subtitle: `${count} ${plural(count, ['учасник', 'учасники', 'учасників'])}${onlineCount ? ` · ${onlineCount} в мережі` : ''}`,
    }
  }
  const s = findStudent(c.participantIds[0])
  // Співрозмовник видалив цю розмову у себе (або його акаунт видалено): писати вже нікому.
  if (!s) return { title: 'Розмову завершено', members: [], isGroup: false, subtitle: 'співрозмовника вже немає в цій розмові', blocked: true }
  if (s.blockedAt) return { title: s.fullName, student: s, members: [s], isGroup: false, subtitle: 'профіль заблоковано', blocked: true }
  const isOnline = online.has(s.id)
  return {
    title: s.fullName,
    student: { ...s, online: isOnline },
    members: [s],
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

/** Тег біля імені в групі: «викладач» або «староста» (обидва, якщо збігаються). */
export function groupTag(person, isStarosta) {
  const tags = [person?.isTeacher && 'викладач', isStarosta && 'староста'].filter(Boolean)
  return tags.length ? tags.join(' · ') : undefined
}
