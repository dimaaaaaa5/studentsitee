-- =====================================================================
-- Групові чати (створення, учасники, назва) і реакції на повідомлення.
-- Запуск: Supabase → SQL Editor → вставити весь файл → Run (один раз).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. Групові чати. Таблиці вже є (conversations.type = 'group');
--    створюють і змінюють групи лише ці функції, напряму — ніхто.
--    Керує групою її автор (conversations.created_by).
-- ---------------------------------------------------------------------

-- Створити групу: назва + учасники (до 50 разом з автором). Повертає id розмови.
create or replace function public.create_group_conversation(p_title text, p_members uuid[])
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me     uuid := auth.uid();
  v_title  text := btrim(coalesce(p_title, ''));
  v_conv   uuid;
  v_ids    uuid[];
begin
  if v_me is null then
    raise exception 'Потрібно увійти';
  end if;
  if public.is_blocked() then
    raise exception 'Ваш профіль заблоковано';
  end if;
  if char_length(v_title) not between 1 and 80 then
    raise exception 'Назва групи — від 1 до 80 символів';
  end if;

  -- Лише існуючі, незаблоковані, без повторів і без самого автора.
  select coalesce(array_agg(distinct p.id), '{}') into v_ids
  from public.profiles p
  where p.id = any (coalesce(p_members, '{}')) and p.id <> v_me and p.blocked_at is null;

  if cardinality(v_ids) < 1 then
    raise exception 'Додайте хоча б одного учасника';
  end if;
  if cardinality(v_ids) > 49 then
    raise exception 'У групі може бути до 50 учасників';
  end if;

  insert into public.conversations (type, title, created_by) values ('group', v_title, v_me) returning id into v_conv;
  insert into public.conversation_members (conversation_id, user_id) values (v_conv, v_me);
  insert into public.conversation_members (conversation_id, user_id) select v_conv, unnest(v_ids);
  return v_conv;
end;
$$;

-- Перевірка: поточний користувач — автор цієї групи.
create or replace function public.is_group_owner(p_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversations
    where id = p_conversation and type = 'group' and created_by = auth.uid()
  );
$$;

-- Додати учасників (лише автор групи). Повертає, скільки додано.
create or replace function public.add_group_members(p_conversation uuid, p_members uuid[])
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_added integer;
begin
  if not public.is_group_owner(p_conversation) or public.is_blocked() then
    raise exception 'Додавати учасників може лише автор групи';
  end if;

  insert into public.conversation_members (conversation_id, user_id)
  select p_conversation, p.id
  from public.profiles p
  where p.id = any (coalesce(p_members, '{}')) and p.blocked_at is null
  on conflict do nothing;
  get diagnostics v_added = row_count;

  if (select count(*) from public.conversation_members where conversation_id = p_conversation) > 50 then
    raise exception 'У групі може бути до 50 учасників';
  end if;
  return v_added;
end;
$$;

-- Прибрати учасника (лише автор; сам автор виходить звичайним «Вийти з групи»).
create or replace function public.remove_group_member(p_conversation uuid, p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_group_owner(p_conversation) or public.is_blocked() then
    raise exception 'Прибирати учасників може лише автор групи';
  end if;
  if p_user = auth.uid() then
    raise exception 'Щоб вийти з групи, скористайтеся «Вийти з групи»';
  end if;
  delete from public.conversation_members where conversation_id = p_conversation and user_id = p_user;
end;
$$;

-- Перейменувати групу (лише автор).
create or replace function public.rename_group(p_conversation uuid, p_title text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_group_owner(p_conversation) or public.is_blocked() then
    raise exception 'Перейменувати групу може лише її автор';
  end if;
  if char_length(btrim(coalesce(p_title, ''))) not between 1 and 80 then
    raise exception 'Назва групи — від 1 до 80 символів';
  end if;
  update public.conversations set title = btrim(p_title) where id = p_conversation;
end;
$$;

revoke execute on function public.create_group_conversation(text, uuid[]) from public, anon;
revoke execute on function public.add_group_members(uuid, uuid[]) from public, anon;
revoke execute on function public.remove_group_member(uuid, uuid) from public, anon;
revoke execute on function public.rename_group(uuid, text) from public, anon;

-- Автор вийшов — керування переходить до найдавнішого учасника; порожня група видаляється.
create or replace function public.group_member_left()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_next uuid;
begin
  if not exists (select 1 from public.conversations where id = old.conversation_id and type = 'group') then
    return old;
  end if;
  select user_id into v_next from public.conversation_members
  where conversation_id = old.conversation_id
  order by joined_at, user_id
  limit 1;

  if v_next is null then
    delete from public.conversations where id = old.conversation_id;
  else
    update public.conversations set created_by = v_next
    where id = old.conversation_id and created_by = old.user_id;
  end if;
  return old;
end;
$$;

create trigger conversation_members_group_left
  after delete on public.conversation_members
  for each row execute function public.group_member_left();

-- Сповіщення «Вас додали до групи».
create or replace function public.notify_group_added()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  c public.conversations;
begin
  select * into c from public.conversations where id = new.conversation_id;
  if c.type = 'group' then
    perform public.notify(new.user_id, 'message', 'Вас додали до групи',
      format('%s — група «%s».', public.actor_name(), c.title));
  end if;
  return new;
end;
$$;

create trigger conversation_members_group_added
  after insert on public.conversation_members
  for each row execute function public.notify_group_added();


-- ---------------------------------------------------------------------
-- 2. Реакції на повідомлення (👍 ❤️ 😂 …)
-- ---------------------------------------------------------------------

create table public.message_reactions (
  message_id  uuid not null references public.messages (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  emoji       text not null check (char_length(emoji) between 1 and 16),
  created_at  timestamptz not null default now(),
  primary key (message_id, user_id, emoji)
);

create index message_reactions_message_idx on public.message_reactions (message_id);

-- Повідомлення видно лише учасникам розмови — їхні реакції теж.
create or replace function public.can_see_message(p_message uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.messages m
    where m.id = p_message and public.is_conversation_member(m.conversation_id)
  );
$$;

alter table public.message_reactions enable row level security;
revoke all on public.message_reactions from anon;

create policy "reactions: read" on public.message_reactions for select to authenticated
  using (public.can_see_message(message_id));
create policy "reactions: add" on public.message_reactions for insert to authenticated
  with check (user_id = auth.uid() and public.can_see_message(message_id));
create policy "reactions: remove own" on public.message_reactions for delete to authenticated
  using (user_id = auth.uid());

create policy "blocked: no insert" on public.message_reactions as restrictive for insert to authenticated
  with check (not public.is_blocked());
create policy "blocked: no delete" on public.message_reactions as restrictive for delete to authenticated
  using (not public.is_blocked());

-- Реакції й нові назви груп з'являються в усіх учасників одразу.
alter publication supabase_realtime add table public.message_reactions;
alter publication supabase_realtime add table public.conversations;
