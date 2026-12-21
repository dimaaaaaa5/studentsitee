-- Адміністрація (moderator / admin) може видаляти відгуки, наприклад спам чи образи.
-- Студенти свої відгуки не видаляють.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).

grant delete on table public.feedback to authenticated;

create policy "feedback: staff delete" on public.feedback for delete to authenticated
  using (public.is_staff());
