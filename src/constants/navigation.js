import {
  BookOpen,
  CalendarDays,
  FolderKanban,
  House,
  Inbox,
  Megaphone,
  Menu,
  MessageSquare,
  MessageSquareHeart,
  ShieldBan,
  StickyNote,
  Flag,
  MapPin,
} from 'lucide-react'

export const MAIN_NAV = [
  { to: '/', label: 'Головна', icon: House, end: true },
  { to: '/announcements', label: 'Оголошення', icon: Megaphone },
  { to: '/board', label: 'Студ-дошка', icon: StickyNote },
  { to: '/messages', label: 'Повідомлення', icon: MessageSquare },
  { to: '/study', label: 'Навчання', icon: BookOpen },
  { to: '/projects', label: 'Проєкти', icon: FolderKanban },
  { to: '/events', label: 'Події', icon: CalendarDays },
  { to: '/map', label: 'Навігатор', icon: MapPin },
  { to: '/feedback', label: 'Відгуки', icon: MessageSquareHeart },
]

/** Shown only to moderators and admins. */
export const STAFF_NAV = [
  { to: '/admin/blacklist', label: 'Чорний список', icon: ShieldBan },
  { to: '/admin/feedback', label: 'Відгуки', icon: Inbox },
  { to: '/admin/reports', label: 'Скарги', icon: Flag },
]

const nav = (to) => MAIN_NAV.find((n) => n.to === to)

// Mobile bottom bar: the most used sections + a button that opens the full menu.
export const BOTTOM_NAV = [nav('/'), nav('/board'), nav('/events'), nav('/messages'), { action: 'menu', label: 'Меню', icon: Menu }]

export const APP_NAME = 'LP Community'
export const APP_TAGLINE = 'Студентська спільнота'

