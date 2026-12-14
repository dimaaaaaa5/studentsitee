import { BookOpen, CalendarDays, FolderKanban, Megaphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { tone } from '@/constants/theme'
import { cn } from '@/utils/cn'

// The four shortcut tiles from slide 2 (letter badge + title + subtitle).
const LINKS = [
  { to: '/announcements', letter: 'О', title: 'Оголошення', text: 'Новини та можливості', tone: 'primary', icon: Megaphone },
  { to: '/projects', letter: 'П', title: 'Проєкти', text: 'IT-проєкти та стажування', tone: 'violet', icon: FolderKanban },
  { to: '/study', letter: 'Б', title: 'Бібліотека', text: 'Підручники та методички', tone: 'green', icon: BookOpen },
  { to: '/events', letter: 'Д', title: 'Події', text: 'Лекції та воркшопи', tone: 'orange', icon: CalendarDays },
]

export function QuickLinks() {
  return (
    <nav aria-label="Швидкий доступ" className="grid grid-cols-2 gap-3 @2xl:grid-cols-4 @2xl:gap-4">
      {LINKS.map(({ to, letter, title, text, tone: t, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          className={cn(
            'group panel relative isolate overflow-hidden p-4 shadow-card sm:p-5',
            'transition-[transform,box-shadow,border-color] duration-300 ease-smooth hover:-translate-y-1 hover:border-line-strong hover:shadow-glow',
          )}
        >
          <div className={cn('absolute inset-0 -z-10 bg-gradient-to-br opacity-[0.14] transition-opacity group-hover:opacity-25', tone(t).gradient)} aria-hidden />
          <Icon
            className="absolute -right-3 -bottom-3 -z-10 size-20 text-fg opacity-[0.06] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
            strokeWidth={1.5}
            aria-hidden
          />
          <span className={cn('flex size-10 items-center justify-center rounded-control text-lg font-bold', tone(t).solid)}>{letter}</span>
          <h3 className="mt-3 text-lg font-bold sm:text-xl">{title}</h3>
          <p className="mt-1 text-sm leading-snug text-muted">{text}</p>
        </Link>
      ))}
    </nav>
  )
}
