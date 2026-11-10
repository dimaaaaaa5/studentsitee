import { minutesAgo } from '@/utils/date'

// Seed conversations for a new account. 'me' marks the account owner's messages.
const m = (id, authorId, text, minutes) => ({ id, authorId, text, sentAt: minutesAgo(minutes) })
const DAY = 60 * 24

export function seedConversations() {
  return [
    {
      id: 'conv-olena',
      type: 'direct',
      participantIds: ['s1'],
      lastReadAt: minutesAgo(60),
      muted: false,
      messages: [
        m('o1', 's1', 'Привіт! Бачила, що ти записався на лекцію про ШІ 🙂', 2 * DAY),
        m('o2', 'me', 'Так! Ти теж ідеш?', 2 * DAY - 5),
        m('o3', 's1', 'Звісно. Можемо сісти разом', 2 * DAY - 7),
        m('o4', 'me', 'Домовились 👍', 2 * DAY - 8),
        m('o5', 's1', 'До речі, у мене є конспект з лінійної алгебри, якщо треба — скину', 20),
      ],
    },
    {
      id: 'conv-team',
      type: 'group',
      title: 'Розумна аудиторія · команда',
      participantIds: ['s1', 's2', 's5'],
      lastReadAt: minutesAgo(90),
      muted: false,
      messages: [
        m('t1', 's1', 'Всім привіт! Завтра тестуємо датчики CO₂ у 210-й', DAY),
        m('t2', 's5', 'Я підготую макет нового дашборду до вечора', DAY - 30),
        m('t3', 'me', 'Можу взяти фронтенд для графіків', DAY - 45),
        m('t4', 's2', 'Прошивку оновив, можна підключатися о 17:30', 70),
      ],
    },
    {
      id: 'conv-andriy',
      type: 'direct',
      participantIds: ['s3'],
      lastReadAt: minutesAgo(3 * 60),
      muted: false,
      messages: [
        m('a1', 'me', 'Привіт, а мітап Python цього тижня буде?', 5 * 60),
        m('a2', 's3', 'Так, у п’ятницю о 17:30 у коворкінгу', 4 * 60),
        m('a3', 's3', 'Задачу тижня вже розв’язав? 😄', 55),
      ],
    },
    {
      id: 'conv-sofia',
      type: 'direct',
      participantIds: ['s4'],
      lastReadAt: minutesAgo(10),
      muted: false,
      messages: [
        m('s1', 's4', 'Hi! Нагадую про Speaking Club у четвер о 17:00', DAY + 120),
        m('s2', 'me', 'Дякую, буду!', DAY + 100),
      ],
    },
    {
      id: 'conv-taras',
      type: 'direct',
      participantIds: ['s6'],
      lastReadAt: minutesAgo(1),
      muted: true,
      messages: [
        m('r1', 's6', 'Якщо цікаво — приходь у лабораторію робототехніки в середу', 6 * DAY),
        m('r2', 'me', 'Цікаво! А що треба вміти?', 6 * DAY - 20),
        m('r3', 's6', 'Нічого особливого, навчимо 🙂', 6 * DAY - 25),
      ],
    },
  ]
}

// Demo auto-replies (no real recipients exist yet).
export const DEMO_REPLIES = [
  'Ок, домовились 👍',
  'Звучить добре!',
  'Зараз гляну і відпишу',
  'Дякую! 🙌',
  'А можна детальніше?',
  'Так, я теж про це думав(-ла)',
]
