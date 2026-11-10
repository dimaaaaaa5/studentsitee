import { AlarmClock, CalendarDays, FolderKanban, Megaphone, Users } from 'lucide-react'

export const NOTIFICATION_KINDS = {
  deadline: { icon: AlarmClock, tone: 'amber' },
  event: { icon: CalendarDays, tone: 'orange' },
  announcement: { icon: Megaphone, tone: 'primary' },
  community: { icon: Users, tone: 'green' },
  project: { icon: FolderKanban, tone: 'violet' },
}
