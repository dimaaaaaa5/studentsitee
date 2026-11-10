import {
  AlarmClock,
  Armchair,
  FileText,
  HandHelping,
  NotebookPen,
  Package,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  CalendarDays,
  Code2,
  Cpu,
  GraduationCap,
  Home,
  Landmark,
  Languages,
  Laptop,
  Mic,
  Newspaper,
  Palette,
  PartyPopper,
  PenTool,
  Presentation,
  Rocket,
  Trophy,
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

export const COMMUNITY_CATEGORIES = {
  code: { label: 'Програмування', icon: Code2 },
  tech: { label: 'Технології', icon: Cpu },
  ai: { label: 'Штучний інтелект', icon: Bot },
  business: { label: 'Стартапи', icon: Rocket },
  design: { label: 'Дизайн', icon: Palette },
  sport: { label: 'Спорт', icon: Trophy },
  languages: { label: 'Мови', icon: Languages },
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

// ---- Marketplace (stage 5) ----
export const MARKET_CATEGORIES = {
  books: { label: 'Книги', tone: 'violet', icon: BookOpen },
  electronics: { label: 'Електроніка', tone: 'cyan', icon: Laptop },
  furniture: { label: 'Меблі', tone: 'amber', icon: Armchair },
  services: { label: 'Студентські послуги', short: 'Послуги', tone: 'green', icon: HandHelping },
  other: { label: 'Інше', tone: 'pink', icon: Package },
}

export const CONDITIONS = {
  new: { label: 'Нове', tone: 'green' },
  likeNew: { label: 'Як нове', tone: 'cyan' },
  good: { label: 'Добрий стан', tone: 'primary' },
  fair: { label: 'Задовільний', tone: 'amber' },
}
