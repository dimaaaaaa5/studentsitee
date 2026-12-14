import {
  AlarmClock,
  FileText,
  NotebookPen,
  Award,
  BookOpen,
  Briefcase,
  CalendarDays,
  Code2,
  GraduationCap,
  Home,
  Landmark,
  Laptop,
  Mic,
  Newspaper,
  PartyPopper,
  PenTool,
  Presentation,
  Trophy,
  Music,
  Gamepad2,
  Palette,
  Sparkles,
} from 'lucide-react'

// Announcement categories. The first six come from slide 3; tutoring and university news
// were added in stage 4. `tone` drives badge / bar / cover colors.
export const ANNOUNCEMENT_CATEGORIES = {
  study: { label: 'Навчання', tone: 'primary', icon: GraduationCap },
  scholarships: { label: 'Стипендії та гранти', short: 'Стипендії', tone: 'green', icon: Award },
  events: { label: 'Події', tone: 'orange', icon: CalendarDays },
  work: { label: 'Робота', tone: 'pink', icon: Briefcase },
  tutoring: { label: 'Репетиторство', tone: 'amber', icon: Presentation },
  news: { label: 'Новини університету', short: 'Новини', tone: 'cyan', icon: Newspaper },
  dorms: { label: 'Гуртожитки', tone: 'cyan', icon: Home },
  library: { label: 'Бібліотека', tone: 'violet', icon: BookOpen },
}

// Event types (colored pills on slide 4).
export const EVENT_TYPES = {
  lecture: { label: 'Лекція', tone: 'violet', icon: Mic },
  meetup: { label: 'Мітап', tone: 'violet', icon: Code2 },
  hackathon: { label: 'Хакатон', tone: 'orange', icon: Laptop },
  workshop: { label: 'Воркшоп', tone: 'amber', icon: PenTool },
  official: { label: 'Університет', tone: 'primary', icon: Landmark },
  community: { label: 'Спільнота', tone: 'green', icon: PartyPopper },
  sport: { label: 'Спорт', tone: 'green', icon: Trophy },
  deadline: { label: 'Дедлайн', tone: 'amber', icon: AlarmClock },
}

/** { value, label } options for chip groups / selects, with an "all" option first. */
export const toOptions = (map, allLabel = 'Усі') => [
  { value: 'all', label: allLabel },
  ...Object.entries(map).map(([value, c]) => ({ value, label: c.label })),
]

// ---- Learning & library (stage 5) ----
export const RESOURCE_TYPES = {
  notes: { label: 'Конспекти', single: 'Конспект', tone: 'violet', icon: NotebookPen },
  textbook: { label: 'Підручники', single: 'Підручник', tone: 'primary', icon: BookOpen },
  methodical: { label: 'Методички', single: 'Методичка', tone: 'green', icon: FileText },
  programming: { label: 'Програмування', single: 'Онлайн-ресурс', tone: 'amber', icon: Code2 },
}

export const SUBJECTS = {
  math: { label: 'Математика' },
  physics: { label: 'Фізика' },
  programming: { label: 'Програмування' },
  web: { label: 'Веброзробка' },
  databases: { label: 'Бази даних' },
  os: { label: 'Операційні системи' },
  electrical: { label: 'Електротехніка' },
  english: { label: 'Англійська мова' },
  economics: { label: 'Економіка' },
}

// Студ-дошка: оголошення студентів.
export const BOARD_CATEGORIES = {
  sport: { label: 'Спорт', tone: 'green', icon: Trophy },
  music: { label: 'Музика та вокал', short: 'Музика', tone: 'pink', icon: Music },
  study: { label: 'Навчання', tone: 'primary', icon: GraduationCap },
  games: { label: 'Ігри', tone: 'violet', icon: Gamepad2 },
  hobby: { label: 'Хобі', tone: 'amber', icon: Palette },
  other: { label: 'Інше', tone: 'cyan', icon: Sparkles },
}
