-- =====================================================================
-- Контакти в профілі, файли в повідомленнях, «прочитано», автоматичні сповіщення.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Контакти в профілі (корпоративна пошта вже є — колонка email)
-- ---------------------------------------------------------------------

alter table public.profiles
  add column phone text not null default ''
    check (phone = '' or phone ~ '^\+?[0-9 ()-]{7,20}$'),
  add column contact_email text not null default ''
    check (contact_email = '' or contact_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');

grant update (phone, contact_email) on public.profiles to authenticated;


-- ---------------------------------------------------------------------
-- 2. Фото та файли в повідомленнях
-- ---------------------------------------------------------------------

alter table public.messages
  add column attachment_path text,             -- chat/<conversation_id>/<файл>
  add column attachment_name text,
  add column attachment_type text,             -- MIME, напр. image/jpeg
  add column attachment_size integer check (attachment_size is null or attachment_size > 0);

-- Повідомлення може бути лише файлом (без тексту).
alter table public.messages drop constraint if exists messages_text_check;
alter table public.messages add constraint messages_text_check
  check (char_length(text) <= 4000 and (char_length(text) >= 1 or attachment_path is not null));
-- Файл лежить у папці своєї розмови.
alter table public.messages add constraint messages_attachment_folder_check
  check (attachment_path is null or attachment_path like conversation_id::text || '/%');

-- Сховище файлів чату: приватне, до 10 МБ, доступ лише учасникам розмови.
insert into storage.buckets (id, name, public, file_size_limit)
values ('chat', 'chat', false, 10485760)
on conflict (id) do nothing;

create or replace function public.is_chat_folder_member(p_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (storage.foldername(p_name))[1] ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.is_conversation_member(((storage.foldername(p_name))[1])::uuid),
    false
  );
$$;

create policy "chat files: read" on storage.objects for select to authenticated
  using (bucket_id = 'chat' and public.is_chat_folder_member(name));
create policy "chat files: upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'chat' and public.is_chat_folder_member(name));


-- ---------------------------------------------------------------------
-- 3. «Прочитано»: співрозмовник бачить, коли ви прочитали повідомлення
-- ---------------------------------------------------------------------

alter publication supabase_realtime add table public.conversation_members;


-- ---------------------------------------------------------------------
-- 4. Автоматичні сповіщення
--    Створюються тригерами в базі, тому їх неможливо підробити з браузера.
-- ---------------------------------------------------------------------

-- Ім'я того, хто виконує дію (або «Адміністратор», якщо дію виконано в панелі Supabase).
create or replace function public.actor_name()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select nullif(trim(first_name || ' ' || last_name), '') from public.profiles where id = auth.uid()),
    'Адміністратор'
  );
$$;

-- Одне сповіщення. Самому собі не надсилаємо.
create or replace function public.notify(
  p_user uuid, p_kind text, p_title text, p_text text,
  p_target_type text default null, p_target_id uuid default null, p_important boolean default false
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.notifications (user_id, kind, title, text, target_type, target_id, important)
  select p_user, p_kind, p_title, p_text, p_target_type, p_target_id, p_important
  where p_user is not null and p_user is distinct from auth.uid();
$$;

-- Викликати можуть лише тригери (не браузер).
revoke execute on function public.notify(uuid, text, text, text, text, uuid, boolean) from public, anon, authenticated;
revoke execute on function public.actor_name() from public, anon;

-- ---------- Проєкти ----------

-- Проєкт видалено → усім учасникам.
create or replace function public.notify_project_deleted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify(m.user_id, 'project', 'Проєкт видалено',
    format('Проєкт «%s» видалено (%s).', old.title, public.actor_name()), null, null, true)
  from public.project_members m
  where m.project_id = old.id;
  return old;
end;
$$;

create trigger projects_notify_deleted
  before delete on public.projects
  for each row execute function public.notify_project_deleted();

-- Змінено статус → усім учасникам.
create or replace function public.notify_project_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify(m.user_id, 'project', 'Статус проєкту змінено',
    format('«%s»: %s.', new.title,
      case new.status when 'recruiting' then 'шукають учасників' when 'active' then 'в розробці' else 'завершено' end),
    'project', new.id)
  from public.project_members m
  where m.project_id = new.id;
  return new;
end;
$$;

create trigger projects_notify_status
  after update of status on public.projects
  for each row when (old.status is distinct from new.status)
  execute function public.notify_project_status();

-- Новий учасник → автору.
create or replace function public.notify_project_joined()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.projects;
begin
  select * into p from public.projects where id = new.project_id;
  if new.user_id <> p.owner_id then
    perform public.notify(p.owner_id, 'project', 'Новий учасник проєкту',
      format('%s — тепер у команді «%s».', public.actor_name(), p.title), 'project', p.id);
  end if;
  return new;
end;
$$;

create trigger project_members_notify_joined
  after insert on public.project_members
  for each row execute function public.notify_project_joined();

-- Учасник вийшов → автору; автор прибрав учасника → учаснику.
create or replace function public.notify_project_left()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.projects;
begin
  select * into p from public.projects where id = old.project_id;
  if not found then
    return old; -- видаляється весь проєкт — про це окреме сповіщення
  end if;
  if old.user_id = auth.uid() then
    perform public.notify(p.owner_id, 'project', 'Учасник вийшов з проєкту',
      format('%s більше не в команді «%s».', public.actor_name(), p.title), 'project', p.id);
  else
    perform public.notify(old.user_id, 'project', 'Вас прибрано з проєкту',
      format('Вас більше немає в команді «%s».', p.title), 'project', p.id, true);
  end if;
  return old;
end;
$$;

create trigger project_members_notify_left
  after delete on public.project_members
  for each row execute function public.notify_project_left();

-- ---------- Події ----------

-- Подію скасовано → усім, хто збирався піти.
create or replace function public.notify_event_deleted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify(a.user_id, 'event', 'Подію скасовано',
    format('«%s» (%s) не відбудеться.', old.title, to_char(old.starts_at at time zone 'Europe/Kyiv', 'DD.MM, HH24:MI')),
    null, null, true)
  from public.event_attendees a
  where a.event_id = old.id;
  return old;
end;
$$;

create trigger events_notify_deleted
  before delete on public.events
  for each row execute function public.notify_event_deleted();

-- Хтось іде на подію → її автору.
create or replace function public.notify_event_going()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  e public.events;
begin
  select * into e from public.events where id = new.event_id;
  perform public.notify(e.created_by, 'event', 'Новий учасник події',
    format('%s іде на «%s».', public.actor_name(), e.title), 'event', e.id);
  return new;
end;
$$;

create trigger event_attendees_notify
  after insert on public.event_attendees
  for each row execute function public.notify_event_going();

-- ---------- Спільноти ----------

-- Новий учасник → адміністраторам спільноти.
create or replace function public.notify_community_joined()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.communities;
begin
  select * into c from public.communities where id = new.community_id;
  perform public.notify(m.user_id, 'community', 'Новий учасник спільноти',
    format('%s приєднується до «%s».', public.actor_name(), c.name), 'community', c.id)
  from public.community_members m
  where m.community_id = c.id and m.role = 'admin';
  return new;
end;
$$;

create trigger community_members_notify
  after insert on public.community_members
  for each row execute function public.notify_community_joined();

-- Новий допис → іншим учасникам спільноти.
create or replace function public.notify_community_post()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.communities;
begin
  select * into c from public.communities where id = new.community_id;
  perform public.notify(m.user_id, 'community', format('Новий допис у «%s»', c.name),
    format('%s: %s', public.actor_name(), left(new.text, 120)), 'community', c.id)
  from public.community_members m
  where m.community_id = c.id;
  return new;
end;
$$;

create trigger community_posts_notify
  after insert on public.community_posts
  for each row execute function public.notify_community_post();

-- ---------- Оголошення ----------

-- Нове оголошення → усім студентам (закріплене — як важливе).
create or replace function public.notify_announcement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify(p.id, 'announcement', 'Нове оголошення', new.title, 'announcement', new.id, new.pinned)
  from public.profiles p;
  return new;
end;
$$;

create trigger announcements_notify
  after insert on public.announcements
  for each row execute function public.notify_announcement();
