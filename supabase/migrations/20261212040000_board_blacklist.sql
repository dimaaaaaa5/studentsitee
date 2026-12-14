-- =====================================================================
-- Студ-дошка (оголошення студентів: футбол, вокал, навчання…) і чорний список.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. Оголошення публікує лише адміністрація
--    (прибирає студентські оголошення, якщо їх встигли ввімкнути).
-- ---------------------------------------------------------------------

drop trigger if exists announcements_prepare_student on public.announcements;
drop function if exists public.prepare_student_announcement();
drop policy if exists "announcements: students create" on public.announcements;
drop policy if exists "announcements: edit own" on public.announcements;
drop policy if exists "announcements: delete own" on public.announcements;


-- ---------------------------------------------------------------------
-- 1. Студ-дошка
-- ---------------------------------------------------------------------

create table public.board_posts (
  id          uuid primary key default gen_random_uuid(),
  category    text not null check (category in ('sport', 'music', 'study', 'games', 'hobby', 'other')),
  title       text not null check (char_length(title) between 3 and 120),
  text        text not null default '' check (char_length(text) <= 2000),
  schedule    text check (char_length(schedule) <= 120),   -- «Щочетверга о 18:00»
  location    text check (char_length(location) <= 120),
  contact     text check (char_length(contact) <= 120),
  author_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now()
);

create index board_posts_created_idx on public.board_posts (created_at desc);

alter table public.board_posts enable row level security;

create policy "board: read"   on public.board_posts for select to authenticated using (true);
create policy "board: create" on public.board_posts for insert to authenticated with check (author_id = auth.uid());
create policy "board: edit own" on public.board_posts for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid());
-- Видалити може автор або адміністрація.
create policy "board: delete" on public.board_posts for delete to authenticated
  using (author_id = auth.uid() or public.is_staff());


-- ---------------------------------------------------------------------
-- 2. Чорний список
-- ---------------------------------------------------------------------

alter table public.profiles
  add column blocked_at timestamptz,
  add column blocked_reason text check (char_length(blocked_reason) <= 300);

-- Чи заблоковано поточного користувача.
create or replace function public.is_blocked()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select blocked_at is not null from public.profiles where id = auth.uid()), false);
$$;

-- Заблокувати / розблокувати — лише адміністрація. Колонки blocked_* напряму не змінити.
create or replace function public.block_user(p_user uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    raise exception 'Лише для адміністрації';
  end if;
  if p_user = auth.uid() then
    raise exception 'Не можна заблокувати себе';
  end if;
  if exists (select 1 from public.profiles where id = p_user and role in ('moderator', 'admin')) then
    raise exception 'Не можна заблокувати адміністратора';
  end if;
  update public.profiles
  set blocked_at = now(), blocked_reason = nullif(trim(p_reason), '')
  where id = p_user;
end;
$$;

create or replace function public.unblock_user(p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    raise exception 'Лише для адміністрації';
  end if;
  update public.profiles set blocked_at = null, blocked_reason = null where id = p_user;
end;
$$;

revoke execute on function public.block_user(uuid, text) from public, anon;
revoke execute on function public.unblock_user(uuid) from public, anon;

-- Заблокований студент нічого не створює й не змінює (обмежувальні правила
-- діють разом з усіма іншими).
do $$
declare
  t text;
begin
  foreach t in array array[
    'messages', 'board_posts', 'projects', 'project_members', 'events', 'event_attendees',
    'feedback', 'saved_resources', 'book_reservations', 'conversation_members',
    'community_members', 'community_posts', 'post_likes'
  ] loop
    execute format('create policy "blocked: no insert" on public.%I as restrictive for insert to authenticated with check (not public.is_blocked())', t);
    execute format('create policy "blocked: no update" on public.%I as restrictive for update to authenticated using (not public.is_blocked())', t);
    execute format('create policy "blocked: no delete" on public.%I as restrictive for delete to authenticated using (not public.is_blocked())', t);
  end loop;
end;
$$;

create policy "blocked: no profile edits" on public.profiles as restrictive for update to authenticated
  using (not public.is_blocked());

-- Розмову із заблокованим теж не почати.
create or replace function public.start_direct_conversation(p_other_user uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me    uuid := auth.uid();
  v_conv  uuid;
begin
  if v_me is null then
    raise exception 'Потрібно увійти';
  end if;
  if public.is_blocked() then
    raise exception 'Ваш профіль заблоковано';
  end if;
  if p_other_user = v_me then
    raise exception 'Не можна написати самому собі';
  end if;
  if not exists (select 1 from public.profiles where id = p_other_user) then
    raise exception 'Студента не знайдено';
  end if;
  if exists (select 1 from public.profiles where id = p_other_user and blocked_at is not null) then
    raise exception 'Профіль заблоковано';
  end if;

  select c.id into v_conv
  from public.conversations c
  join public.conversation_members a on a.conversation_id = c.id and a.user_id = v_me
  join public.conversation_members b on b.conversation_id = c.id and b.user_id = p_other_user
  where c.type = 'direct'
  limit 1;

  if v_conv is null then
    insert into public.conversations (type, created_by) values ('direct', v_me) returning id into v_conv;
    insert into public.conversation_members (conversation_id, user_id) values (v_conv, v_me), (v_conv, p_other_user);
  end if;
  return v_conv;
end;
$$;
