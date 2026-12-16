-- =====================================================================
-- Навчальні матеріали: «для всіх» (додає й видаляє лише адміністрація)
-- і «лише для мене» (особисті матеріали студента, бачить і видаляє лише автор).
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).
-- =====================================================================

alter table public.resources
  add column visibility text not null default 'public' check (visibility in ('public', 'private'));

create index resources_owner_idx on public.resources (created_by) where visibility = 'private';

drop policy if exists "resources: read" on public.resources;
drop policy if exists "resources: staff write" on public.resources;
-- Правило з чернетки «admin resources» (давало адмінам доступ і до чужих особистих матеріалів).
drop policy if exists "resources: admin write" on public.resources;

-- Загальні матеріали бачать усі, особисті — лише автор (навіть адмін чужих не бачить).
create policy "resources: read" on public.resources for select to authenticated
  using (visibility = 'public' or created_by = auth.uid());

-- Студент додає лише особисті матеріали, адміністрація — будь-які.
create policy "resources: create" on public.resources for insert to authenticated
  with check (created_by = auth.uid() and (visibility = 'private' or public.is_staff()));

-- Загальні змінює й видаляє лише адміністрація, особисті — лише автор.
create policy "resources: edit" on public.resources for update to authenticated
  using ((visibility = 'public' and public.is_staff()) or (visibility = 'private' and created_by = auth.uid()))
  with check ((visibility = 'public' and public.is_staff()) or (visibility = 'private' and created_by = auth.uid()));

create policy "resources: delete" on public.resources for delete to authenticated
  using ((visibility = 'public' and public.is_staff()) or (visibility = 'private' and created_by = auth.uid()));

-- Заблокований студент нічого не додає.
create policy "blocked: no insert" on public.resources as restrictive for insert to authenticated
  with check (not public.is_blocked());


-- ---------------------------------------------------------------------
-- Файли матеріалів (bucket «resources»):
--   public/<файл>     — загальні, завантажує адміністрація, читають усі
--   <user_id>/<файл>  — особисті, лише автор
-- ---------------------------------------------------------------------

update storage.buckets
set allowed_mime_types = array[
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/msword',
  'application/vnd.ms-powerpoint',
  'text/plain',
  'image/jpeg',
  'image/png'
]
where id = 'resources';

drop policy if exists "resources files: read" on storage.objects;
drop policy if exists "resources files: staff write" on storage.objects;
drop policy if exists "resources files: admin write" on storage.objects;

create policy "resources files: read" on storage.objects for select to authenticated
  using (
    bucket_id = 'resources'
    and ((storage.foldername(name))[1] = 'public' or (storage.foldername(name))[1] = auth.uid()::text)
  );

create policy "resources files: upload" on storage.objects for insert to authenticated
  with check (
    bucket_id = 'resources'
    and (((storage.foldername(name))[1] = 'public' and public.is_staff()) or (storage.foldername(name))[1] = auth.uid()::text)
  );

create policy "resources files: delete" on storage.objects for delete to authenticated
  using (
    bucket_id = 'resources'
    and (((storage.foldername(name))[1] = 'public' and public.is_staff()) or (storage.foldername(name))[1] = auth.uid()::text)
  );
