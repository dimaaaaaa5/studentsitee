import { daysFromNow } from '@/utils/date'

// Mock student projects. Projects created by the student are added by projectsStore.
// members[0] is the project owner.
export const PROJECTS = [
  {
    id: 'p1',
    title: 'Розумна аудиторія',
    description: 'Система моніторингу заповненості аудиторій та якості повітря на ESP32 з вебпанеллю.',
    details: [
      'Ставимо в аудиторії датчики CO₂, температури та руху. Дані йдуть через MQTT на сервер, а вебпанель показує, де зараз вільно і де варто провітрити.',
      'Пілот уже працює у двох аудиторіях ІКНІ. Наступний крок — мобільна версія та сповіщення для викладачів.',
    ],
    status: 'recruiting',
    tone: 'primary',
    skills: ['IoT', 'React', 'MQTT', 'C++'],
    lookingFor: ['Frontend', 'Embedded'],
    members: [
      { name: 'Олена Коваль', role: 'Тімлід, backend' },
      { name: 'Іван Петренко', role: 'Embedded' },
      { name: 'Марта Гнатів', role: 'Дизайн' },
    ],
    maxMembers: 6,
    createdAt: daysFromNow(-40, '12:00'),
    updatedAt: daysFromNow(-1, '18:00'),
  },
  {
    id: 'p2',
    title: 'LP Schedule Bot',
    description: 'Telegram-бот з розкладом занять, змінами та нагадуваннями для студентів Політехніки.',
    details: [
      'Бот показує розклад на сьогодні й тиждень, повідомляє про заміни та нагадує про пари за 10 хвилин.',
      'Зараз ним користуються понад 600 студентів. Шукаємо людину, яка допоможе перенести бекенд на нову архітектуру.',
    ],
    status: 'active',
    tone: 'cyan',
    skills: ['Python', 'Telegram API', 'PostgreSQL'],
    lookingFor: ['Backend'],
    members: [
      { name: 'Андрій Мельник', role: 'Автор, backend' },
      { name: 'Софія Бойко', role: 'QA' },
    ],
    maxMembers: 4,
    createdAt: daysFromNow(-120, '12:00'),
    updatedAt: daysFromNow(-2, '12:00'),
  },
  {
    id: 'p3',
    title: 'Campus Map AR',
    description: 'Мобільний застосунок із доповненою реальністю для навігації корпусами університету.',
    details: [
      'Наводиш камеру на корпус — бачиш його назву, аудиторії та маршрут до потрібної пари.',
      'Маємо 3D-моделі головного корпусу й корпусу 5. Потрібні люди для UX-досліджень та мобільної розробки.',
    ],
    status: 'recruiting',
    tone: 'violet',
    skills: ['Flutter', 'ARCore', 'UX'],
    lookingFor: ['UI/UX', 'Mobile'],
    members: [
      { name: 'Назар Олійник', role: 'Тімлід, mobile' },
      { name: 'Юлія Савчук', role: 'UX' },
      { name: 'Тарас Лисенко', role: '3D' },
      { name: 'Ірина Ткач', role: 'Mobile' },
    ],
    maxMembers: 6,
    createdAt: daysFromNow(-60, '12:00'),
    updatedAt: daysFromNow(-4, '09:00'),
  },
  {
    id: 'p4',
    title: 'StudyBuddy',
    description: 'Сервіс підбору партнерів для навчання за предметами, графіком і рівнем підготовки.',
    details: [
      'Студенти вказують предмети, з якими хочуть розібратися, та зручний час. Сервіс пропонує партнерів і групи.',
      'Готовий прототип у Figma, починаємо розробку MVP.',
    ],
    status: 'recruiting',
    tone: 'green',
    skills: ['React', 'Node.js', 'Figma'],
    lookingFor: ['Frontend', 'Backend'],
    members: [{ name: 'Софія Бойко', role: 'Автор, product' }],
    maxMembers: 5,
    createdAt: daysFromNow(-10, '12:00'),
    updatedAt: daysFromNow(-6, '12:00'),
  },
  {
    id: 'p5',
    title: 'Енергомонітор гуртожитку',
    description: 'Аналітика споживання електроенергії в гуртожитках з порадами для економії.',
    details: [
      'Збираємо дані лічильників і показуємо мешканцям, скільки енергії споживає їхній поверх та як можна заощадити.',
      'Проєкт завершено: система працює у гуртожитку №8, звіт представлено на студентській конференції.',
    ],
    status: 'done',
    tone: 'amber',
    skills: ['Python', 'Pandas', 'Grafana'],
    lookingFor: [],
    members: [
      { name: 'Віктор Романюк', role: 'Тімлід' },
      { name: 'Максим Гриценко', role: 'Data' },
      { name: 'Олена Коваль', role: 'Візуалізація' },
    ],
    maxMembers: 3,
    createdAt: daysFromNow(-200, '12:00'),
    updatedAt: daysFromNow(-30, '12:00'),
  },
  {
    id: 'p6',
    title: 'CTF Platform LP',
    description: 'Власна платформа для тренувальних CTF-змагань спільноти кібербезпеки.',
    details: [
      'Платформа з задачами, таблицею результатів і автоматичною перевіркою флагів.',
      'Бекенд майже готовий, потрібен фронтенд і люди, які напишуть перші задачі.',
    ],
    status: 'active',
    tone: 'danger',
    skills: ['Go', 'Docker', 'React'],
    lookingFor: ['Frontend', 'Security'],
    members: [
      { name: 'Віктор Романюк', role: 'Автор, backend' },
      { name: 'Іван Петренко', role: 'DevOps' },
    ],
    maxMembers: 5,
    createdAt: daysFromNow(-25, '12:00'),
    updatedAt: daysFromNow(-3, '15:00'),
  },
]

export const PROJECT_STATUS = {
  recruiting: { label: 'Шукають учасників', tone: 'green' },
  active: { label: 'В розробці', tone: 'primary' },
  done: { label: 'Завершено', tone: 'neutral' },
}

// Suggestions for the "required skills" / "roles" inputs in the create form.
export const SKILL_SUGGESTIONS = [
  'React', 'TypeScript', 'Node.js', 'Python', 'C++', 'Go', 'Flutter', 'Figma', 'UX',
  'IoT', 'ML', 'PostgreSQL', 'Docker', 'MQTT', 'Telegram API', 'ARCore', 'Pandas',
]
export const ROLE_SUGGESTIONS = ['Frontend', 'Backend', 'Mobile', 'UI/UX', 'Embedded', 'Data', 'QA', 'DevOps', 'Security']
