-- Тип акаунта: студент або викладач. Обирається при реєстрації, можна змінити в профілі.
-- Показується тегом у профілі та біля імені в групових чатах.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).

alter table public.profiles
  add column if not exists account_type text not null default 'student'
  check (account_type in ('student', 'teacher'));

-- Користувач сам змінює лише цю колонку свого профілю (роль адміністрації — як і раніше, ні).
grant update (account_type) on public.profiles to authenticated;
