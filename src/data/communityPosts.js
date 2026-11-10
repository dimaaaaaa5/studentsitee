import { minutesAgo } from '@/utils/date'

// Mock community posts. Posts written by the student are added by communityPostsStore.
const h = (hours) => minutesAgo(hours * 60)

export const COMMUNITY_POSTS = [
  { id: 'cp1', communityId: 'c1', author: 'Тарас Лисенко', role: 'Адміністратор', text: 'У середу тестуємо нові датчики CO₂ для проєкту «Розумна аудиторія». Приходьте з ноутбуками!', createdAt: h(3), likes: 24, comments: 6 },
  { id: 'cp2', communityId: 'c1', author: 'Марта Гнатів', text: 'Хтось має зайвий ESP32-C3? Готова обміняти на два Arduino Nano.', createdAt: h(28), likes: 5, comments: 3 },
  { id: 'cp3', communityId: 'c2', author: 'Андрій Мельник', role: 'Адміністратор', text: 'Задача тижня: знайти найдовший паліндромний підрядок за O(n). Розбір у четвер на зустрічі 🐍', createdAt: h(5), likes: 41, comments: 12 },
  { id: 'cp4', communityId: 'c2', author: 'Софія Бойко', text: 'Ділюся конспектом з pandas для лабораторних з аналізу даних — посилання в закріпленому каналі.', createdAt: h(30), likes: 33, comments: 4 },
  { id: 'cp5', communityId: 'c2', author: 'Іван Петренко', text: 'Шукаю 2 людей у команду на хакатон SoftServe, потрібен бекенд на FastAPI.', createdAt: h(52), likes: 9, comments: 7 },
  { id: 'cp6', communityId: 'c3', author: 'Назар Олійник', role: 'Адміністратор', text: 'Матч ІКНІ — ІТРЕ вже цього тижня! Збір команди о 17:30 біля стадіону.', createdAt: h(8), likes: 58, comments: 15 },
  { id: 'cp7', communityId: 'c4', author: 'Юлія Савчук', role: 'Адміністратор', text: 'Нагадую: у понеділок рев’ю портфоліо. Надсилайте посилання на Figma заздалегідь.', createdAt: h(10), likes: 18, comments: 2 },
  { id: 'cp8', communityId: 'c5', author: 'Софія Бойко', role: 'Адміністратор', text: 'This Thursday’s topic: “Technology that changed your life”. See you there!', createdAt: h(20), likes: 15, comments: 1 },
  { id: 'cp9', communityId: 'c6', author: 'Максим Гриценко', role: 'Адміністратор', text: 'Запускаємо серію воркшопів з React 19: server components, actions і нові хуки.', createdAt: h(6), likes: 37, comments: 9 },
  { id: 'cp10', communityId: 'c6', author: 'Олена Коваль', role: 'Адміністратор', text: 'Код-рев’ю пет-проєктів у вівторок. Додавайте посилання на GitHub у тред.', createdAt: h(40), likes: 12, comments: 5 },
  { id: 'cp11', communityId: 'c7', author: 'Ірина Ткач', role: 'Адміністратор', text: 'Цього тижня читаємо статтю про механізм уваги в трансформерах. PDF у закріпі.', createdAt: h(4), likes: 46, comments: 11 },
  { id: 'cp12', communityId: 'c7', author: 'Андрій Мельник', text: 'Збираю команду на Kaggle-змагання з класифікації зображень. Пишіть у коментарях!', createdAt: h(33), likes: 21, comments: 8 },
  { id: 'cp13', communityId: 'c8', author: 'Віктор Романюк', role: 'Адміністратор', text: 'У суботу тренувальний CTF: web, crypto, forensics. Командам до 3 осіб.', createdAt: h(12), likes: 29, comments: 6 },
  { id: 'cp14', communityId: 'c9', author: 'Тарас Лисенко', role: 'Адміністратор', text: 'Наш робот-маніпулятор пройшов відбір на національні змагання! 🤖', createdAt: h(16), likes: 64, comments: 14 },
  { id: 'cp15', communityId: 'c10', author: 'Марта Гнатів', role: 'Адміністратор', text: 'Демо-день наприкінці семестру: подавайте заявки на пітч до кінця місяця.', createdAt: h(22), likes: 19, comments: 3 },
]
