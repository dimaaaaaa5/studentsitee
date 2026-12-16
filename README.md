# LP Community

Студентська спільнота: оголошення, студ-дошка, повідомлення, проєкти, події та навчальні матеріали.
Реєстрація — з корпоративною поштою `@lpnu.ua` і кодом підтвердження на пошту.

**Stack:** React 19 · Vite · Tailwind CSS v4 · React Router · Supabase (PostgreSQL, Auth, Realtime, Storage)

## Запуск

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run lint
```

Перед першим запуском створіть у корені файл `.env.local` за зразком `.env.example`
і впишіть адресу та ключ `anon / publishable` свого проєкту Supabase
(Project Settings → API Keys). Файл `.env.local` на GitHub не потрапляє.
Секретний ключ `service_role` / `sb_secret_…` у сайт не додавати ніколи.

## База даних

Схема й правила доступу (RLS) — у `supabase/migrations/`. Як розгорнути базу, призначити адміна
й налаштувати листи з кодом — у `supabase/README.md`.

Листи з кодом підтвердження Supabase надсилає через власний SMTP (налаштовується в панелі
Supabase → Authentication → Emails), у коді немає жодних поштових ключів.

## Структура

```
src/
  components/ui/        Базові компоненти: Button, Input, Select, Modal, Avatar, Badge, …
  components/layout/    Шапка, бічне меню, нижня панель, пошук, PageHeader
  components/widgets/   Повторно використовувані блоки (SectionCard, SearchField, MiniCalendar, …)
  components/features/  Компоненти розділів (announcements, projects, events, study, messages, chat,
                        profile, auth, dashboard, admin)
  pages/                Одна папка на сторінку (ліниве завантаження)
  layouts/ router/      Каркаси сторінок, маршрути, захищені та гостьові маршрути
  context/ hooks/       Auth, Theme, UI, Notifications, Activity та хуки
  services/             Увесь доступ до даних (Supabase) — див. services/README.md
  lib/                  Клієнт Supabase
  constants/ utils/     Категорії, довідники, форматування, дати
  styles/               Дизайн-токени (index.css)
```

Сторінки беруть дані лише через `src/services`, тому заміна джерела даних не зачіпає інтерфейс.

## Перевірки

```bash
npm run lint    # oxlint (браузерне середовище, React hooks, jsx-a11y)
npm run build
```

Теми задаються змінними `--lp-*` у `src/styles/index.css` для `data-theme="dark"` (за замовчуванням)
та `"light"` і доступні в Tailwind як `bg-surface`, `text-muted`, `border-line` тощо.
