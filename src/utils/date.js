// Date helpers. All UI dates use the uk-UA locale; weeks start on Monday.
const LOCALE = 'uk-UA'

const fmt = (opts) => new Intl.DateTimeFormat(LOCALE, opts)
const shortDate = fmt({ day: 'numeric', month: 'short' })
const longDay = fmt({ day: 'numeric', month: 'long' })
const weekdayLong = fmt({ weekday: 'long' })
const monthShort = fmt({ month: 'short' })
const time = fmt({ hour: '2-digit', minute: '2-digit' })

export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд']

export function startOfDay(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

/** Date `days` from today at "HH:MM" — used to keep mock data current. */
export function daysFromNow(days, hhmm = '10:00') {
  const d = startOfDay(new Date())
  d.setDate(d.getDate() + days)
  const [h, m] = hhmm.split(':').map(Number)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

/** Date `minutes` ago — for notifications and messages. */
export function minutesAgo(minutes) {
  return new Date(Date.now() - minutes * 60_000).toISOString()
}

export const isSameDay = (a, b) => startOfDay(a).getTime() === startOfDay(b).getTime()
export const isToday = (date) => isSameDay(date, new Date())

export const formatShortDate = (date) => shortDate.format(new Date(date)) // "14 жовт."
export const formatTime = (date) => time.format(new Date(date)) // "18:00"
export const formatMonthShort = (date) => monthShort.format(new Date(date)).replace('.', '') // "жовт"
export const formatDayMonth = (date) => longDay.format(new Date(date)) // "15 жовтня"

/** "15 жовтня, четвер" */
export const formatLongDate = (date) => `${longDay.format(new Date(date))}, ${weekdayLong.format(new Date(date))}`

/** "Вівторок, 10 листопада" */
export function formatToday(date = new Date()) {
  const w = weekdayLong.format(date)
  return `${w[0].toUpperCase()}${w.slice(1)}, ${longDay.format(date)}`
}

/** "Жовтень 2026" (nominative month name). */
export function formatMonthYear(date) {
  // Intl gives the genitive ("жовтня"); calendars need the nominative ("Жовтень").
  const d = new Date(date)
  return `${MONTHS_NOMINATIVE[d.getMonth()]} ${d.getFullYear()}`
}
const MONTHS_NOMINATIVE = [
  'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
  'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
]

/** "щойно", "5 хв тому", "2 год тому", "вчора", "3 дн. тому", or a short date. */
export function formatRelative(date) {
  const diff = Date.now() - new Date(date).getTime()
  const min = Math.round(diff / 60_000)
  if (min < 1) return 'щойно'
  if (min < 60) return `${min} хв тому`
  const h = Math.round(min / 60)
  if (h < 24) return `${h} год тому`
  const d = Math.round(h / 24)
  if (d === 1) return 'вчора'
  if (d < 7) return `${d} дн. тому`
  return formatShortDate(date)
}

/** "сьогодні", "завтра", "через 3 дні" or a short date — for upcoming items. */
export function formatUpcoming(date) {
  const days = Math.round((startOfDay(date) - startOfDay(new Date())) / 86_400_000)
  if (days === 0) return 'Сьогодні'
  if (days === 1) return 'Завтра'
  return formatShortDate(date)
}

/**
 * 6×7 (or 5×7) matrix of Date objects for a month view, Monday-first,
 * including leading/trailing days from adjacent months.
 */
export function getMonthMatrix(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday = 0
  const start = new Date(year, month, 1 - offset)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const weeks = Math.ceil((offset + daysInMonth) / 7)
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d)),
  )
}

/** Key for grouping by calendar day: "2026-11-10" (local time). */
export function dayKey(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** "2026-11-10" → local Date at midnight (inverse of dayKey). */
export function parseDayKey(key) {
  const [y, m, d] = (key ?? '').split('-').map(Number)
  if (!y || !m || !d) return null
  const date = new Date(y, m - 1, d)
  return Number.isNaN(date.getTime()) ? null : date
}

export function addDays(date, n) {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

/** Same day-of-month `n` months away, clamped to the month length (31 Jan + 1 → 28/29 Feb). */
export function addMonths(date, n) {
  const d = new Date(date)
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(d.getDate(), last))
  return target
}

/** Monday of the week containing `date`. */
export function startOfWeek(date) {
  const d = startOfDay(date)
  return addDays(d, -((d.getDay() + 6) % 7))
}

/** "9 – 15 листопада 2026" / "28 жовтня – 3 листопада 2026" */
export function formatWeekRange(start) {
  const end = addDays(start, 6)
  const sameMonth = start.getMonth() === end.getMonth()
  const left = sameMonth ? start.getDate() : formatDayMonth(start)
  return `${left} – ${formatDayMonth(end)} ${end.getFullYear()}`
}

/** Conversation list time: "14:05" today, "Вчора", weekday this week, else "12 лист." */
export function formatChatTime(date) {
  const d = new Date(date)
  const days = Math.round((startOfDay(new Date()) - startOfDay(d)) / 86_400_000)
  if (days === 0) return formatTime(d)
  if (days === 1) return 'Вчора'
  if (days < 7) return new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(d)
  return formatShortDate(d)
}

/** Day separator in chats: "Сьогодні", "Вчора", "15 листопада". */
export function formatChatDay(date) {
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000)
  if (days === 0) return 'Сьогодні'
  if (days === 1) return 'Вчора'
  return formatDayMonth(date)
}
