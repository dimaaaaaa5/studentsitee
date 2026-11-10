import {
  BookOpen,
  CalendarDays,
  FolderKanban,
  House,
  Megaphone,
  Menu,
  MessageSquare,
  Store,
  Users,
} from 'lucide-react'

// Sidebar order follows slides 3–4 of the presentation (the most complete variant).
export const MAIN_NAV = [
  { to: '/', label: 'Головна', icon: House, end: true },
  { to: '/announcements', label: 'Оголошення', icon: Megaphone },
  { to: '/messages', label: 'Повідомлення', icon: MessageSquare },
  { to: '/study', label: 'Навчання', icon: BookOpen },
  { to: '/projects', label: 'Проєкти', icon: FolderKanban },
  { to: '/communities', label: 'Спільноти', icon: Users },
  { to: '/events', label: 'Події', icon: CalendarDays },
  { to: '/market', label: 'Ринок', icon: Store },
]

// Mobile bottom bar: the most used sections + a button that opens the full menu.
export const BOTTOM_NAV = [
  MAIN_NAV[0],
  MAIN_NAV[1],
  MAIN_NAV[6],
  MAIN_NAV[2],
  { action: 'menu', label: 'Меню', icon: Menu },
]

export const APP_NAME = 'LP Community'
export const UNIVERSITY_NAME = 'Львівська Політехніка'
