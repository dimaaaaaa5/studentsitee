-- Іконка групового чату. Ставить і змінює автор групи або адміністрація.
-- Файл лежить у публічному bucket «avatars» у папці groups/<id групи>/.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).

alter table public.conversations add column if not exists avatar_url text;

-- Чи може поточний користувач керувати групою (автор або адміністрація).
create or replace function public.can_manage_group(p_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversations
    where id = p_conversation and type = 'group'
      and (created_by = auth.uid() or public.is_staff())
  ) and not public.is_blocked();
$$;

-- Папка groups/<uuid>/ → id групи (або null, якщо шлях інший).
create or replace function public.group_folder_id(p_name text)
returns uuid
language sql
immutable
as $$
  select case
    when (storage.foldername(p_name))[1] = 'groups'
     and (storage.foldername(p_name))[2] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then ((storage.foldername(p_name))[2])::uuid
  end;
$$;

-- Поставити (або прибрати, якщо p_url = null) іконку. Приймається лише файл зі сховища цієї групи.
create or replace function public.set_group_avatar(p_conversation uuid, p_url text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.can_manage_group(p_conversation) then
    raise exception 'Змінити іконку може лише автор групи';
  end if;
  if p_url is not null and p_url not like '%/storage/v1/object/public/avatars/groups/' || p_conversation::text || '/%' then
    raise exception 'Неправильний файл іконки';
  end if;
  update public.conversations set avatar_url = p_url where id = p_conversation;
end;
$$;

revoke execute on function public.set_group_avatar(uuid, text) from public, anon;

create policy "avatars: group upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and public.can_manage_group(public.group_folder_id(name)));
create policy "avatars: group update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and public.can_manage_group(public.group_folder_id(name)));
create policy "avatars: group delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and public.can_manage_group(public.group_folder_id(name)));
