-- Точки на карті корпусів додає й видаляє лише адміністрація (раніше — будь-хто з акаунтом).
-- Читати карту можуть усі, хто увійшов.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).

drop policy if exists "Anyone can read campus_places" on public.campus_places;
drop policy if exists "Authenticated can insert campus_places" on public.campus_places;
drop policy if exists "Authenticated can delete campus_places" on public.campus_places;

revoke all on public.campus_places from anon;

create policy "campus_places: read" on public.campus_places for select to authenticated using (true);
create policy "campus_places: staff insert" on public.campus_places for insert to authenticated with check (public.is_staff());
create policy "campus_places: staff update" on public.campus_places for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy "campus_places: staff delete" on public.campus_places for delete to authenticated using (public.is_staff());
