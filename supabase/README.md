# База даних (Supabase)

Схема бази для LP Community — файли в `migrations/`, їх виконують по черзі (за датою в назві).

## Як запустити

1. Створіть проєкт на [supabase.com](https://supabase.com).
2. Відкрийте **SQL Editor** і по черзі виконайте кожен файл із `migrations/` (вставити весь файл → **Run**).
   Кожен файл розрахований на один запуск.
3. У **Project Settings → API** скопіюйте `Project URL` і `anon public` key у файл `.env.local`
   у корені сайту (шаблон — `.env.example`). Цей файл не потрапляє на GitHub.
   Ключ `service_role` у сайт **не додавати ніколи**.
4. Призначте себе адміном (SQL Editor), щоб публікувати оголошення, матеріали, розклад і вести чорний список:
   ```sql
   update public.profiles set role = 'admin' where email = 'ваша.пошта@lpnu.ua';
   ```
5. Листи з кодом:
   - **Authentication → Emails → SMTP Settings** — власний SMTP (наприклад, Brevo: `smtp-relay.brevo.com`, порт `587`);
     вбудована пошта Supabase надсилає лише учасникам команди;
   - **Templates** «Confirm sign up» і «Magic link or OTP» — у тексті листа `{{ .Token }}`;
   - **Sign In / Providers → Email** — `Email OTP length` = **6** (сайт чекає 6 цифр).

## Що в схемі

| Розділ сайту | Таблиці |
|---|---|
| Профілі | `profiles` (створюється автоматично під час реєстрації), `groups` |
| Оголошення | `announcements`, `announcement_views` |
| Спільноти | `communities`, `community_members`, `community_posts`, `post_likes` |
| Події | `events`, `event_attendees` |
| Проєкти | `projects`, `project_members` |
| Навчання | `resources`, `saved_resources`, `book_reservations` |
| Повідомлення | `conversations`, `conversation_members`, `messages` |
| Сповіщення, відгуки | `notifications`, `feedback` |
| Навігація між корпусами | `buildings`, `rooms`, `building_paths`, `schedule_entries` |

Сповіщення створюються тригерами бази даних і надходять у застосунок у реальному часі: нові оголошення, події та проєкти бачать усі користувачі, крім автора. Також сповіщення надсилаються у відповідь на окремі дії в проєктах, подіях і спільнотах.

Файли: bucket `avatars` (фото профілів, публічний) і `resources` (PDF матеріалів, лише для студентів).

## Правила доступу (RLS)

- Неувійшлі відвідувачі не бачать нічого.
- Реєстрація — лише з поштою `@lpnu.ua` (перевіряє сама база).
- Студент змінює лише свій профіль і не може змінити собі роль.
- Оголошення, спільноти, матеріали, розклад і корпуси створює персонал (`moderator` / `admin`).
- Події та проєкти створює будь-який студент; змінює — лише автор.
- Повідомлення бачать і пишуть лише учасники розмови. Розмова створюється функцією
  `start_direct_conversation(p_other_user)`.
- Пости в спільноті пишуть лише її учасники.
- У проєкт не можна вступити, якщо команда заповнена або проєкт завершено.
- Фото профілю — лише у свою папку `avatars/<user_id>/…`.
