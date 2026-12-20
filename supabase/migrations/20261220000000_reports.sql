-- =====================================================================
-- Скарги на оголошення Студ-дошки.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).
-- =====================================================================

create table public.reports (
  id           uuid primary key default gen_random_uuid(),
  post_id      uuid not null references public.board_posts (id) on delete cascade,
  reporter_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reason       text not null check (reason in ('spam', 'scam', 'inappropriate', 'other')),
  description  text not null default '' check (char_length(description) <= 500),
  status       text not null default 'new' check (status in ('new', 'reviewed', 'dismissed')),
  created_at   timestamptz not null default now(),
  unique (post_id, reporter_id)
);

create index reports_status_idx on public.reports (status, created_at desc);

alter table public.reports enable row level security;
revoke all on public.reports from anon;

-- Поскаржитись можна від свого імені і не на власне оголошення.
create policy "reports: send" on public.reports for insert to authenticated
  with check (
    reporter_id = auth.uid()
    and not exists (select 1 from public.board_posts p where p.id = post_id and p.author_id = auth.uid())
  );

-- Скарги бачить і обробляє лише адміністрація.
create policy "reports: staff read"   on public.reports for select to authenticated using (public.is_staff());
create policy "reports: staff update" on public.reports for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy "reports: staff delete" on public.reports for delete to authenticated using (public.is_staff());

-- Змінити можна лише статус.
revoke update on public.reports from authenticated;
grant update (status) on public.reports to authenticated;

-- Заблокований студент не надсилає скарг (так само, як в інших таблицях).
create policy "blocked: no insert" on public.reports as restrictive for insert to authenticated with check (not public.is_blocked());
create policy "blocked: no update" on public.reports as restrictive for update to authenticated using (not public.is_blocked());
create policy "blocked: no delete" on public.reports as restrictive for delete to authenticated using (not public.is_blocked());