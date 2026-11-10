import { minutesAgo } from '@/utils/date'

// Mock notifications. `target` opens the related item in the preview dialog.
export const NOTIFICATIONS = [
  {
    id: 'n1',
    kind: 'deadline',
    important: true,
    title: 'Дедлайн подання на стипендії',
    text: 'Залишилось 12 днів, щоб подати заявку на академічну стипендію.',
    createdAt: minutesAgo(25),
    target: { type: 'event', id: 'e7' },
  },
  {
    id: 'n2',
    kind: 'event',
    important: true,
    title: 'Сьогодні: зустріч з ректоратом',
    text: 'Початок о 18:00 в актовій залі головного корпусу.',
    createdAt: minutesAgo(90),
    target: { type: 'event', id: 'e2' },
  },
  {
    id: 'n3',
    kind: 'announcement',
    important: false,
    title: 'Нове оголошення бібліотеки',
    text: 'Підручники ФЕМ для першокурсників уже доступні.',
    createdAt: minutesAgo(180),
    target: { type: 'announcement', id: 'a1' },
  },
  {
    id: 'n4',
    kind: 'community',
    important: false,
    title: 'Python-мітап у спільноті',
    text: 'Спільнота «Програмування (Python)» запланувала новий мітап.',
    createdAt: minutesAgo(60 * 20),
    target: { type: 'event', id: 'e5' },
  },
  {
    id: 'n5',
    kind: 'project',
    important: true,
    title: 'Проєкт шукає учасників',
    text: '«Розумна аудиторія» шукає Frontend-розробника.',
    createdAt: minutesAgo(60 * 30),
    target: { type: 'project', id: 'p1' },
  },
]
