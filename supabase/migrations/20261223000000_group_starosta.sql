-- Староста обирається в кожній групі окремо (автор групи або адміністрація).
-- Замінює глобальну таблицю starostas з попередньої міграції.
alter table public.conversations
  add column if not exists starosta_id uuid references public.profiles(id) on delete set null;

do $$
begin
  if to_regclass('public.starostas') is not null then
    drop table public.starostas;
  end if;
end $$;

-- Призначити (або зняти, якщо p_user = null) старосту. Лише автор групи чи адміністрація.
create or replace function public.set_group_starosta(p_conversation uuid, p_user uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
  v_type text;
begin
  if auth.uid() is null then raise exception 'Потрібно увійти в акаунт'; end if;
  if public.is_blocked() then raise exception 'Ваш акаунт заблоковано'; end if;
  select created_by, type into v_owner, v_type from public.conversations where id = p_conversation;
  if v_type is distinct from 'group' then raise exception 'Старосту можна обрати лише в групі'; end if;
  if v_owner is distinct from auth.uid() and not public.is_staff() then
    raise exception 'Старосту обирає автор групи';
  end if;
  if p_user is not null and not exists (
    select 1 from public.conversation_members where conversation_id = p_conversation and user_id = p_user
  ) then
    raise exception 'Староста має бути учасником групи';
  end if;
  update public.conversations set starosta_id = p_user where id = p_conversation;
end;
$$;

revoke all on function public.set_group_starosta(uuid, uuid) from public;
grant execute on function public.set_group_starosta(uuid, uuid) to authenticated;

-- Анонімні запитання: ставить лише староста цієї групи.
create or replace function public.ask_anonymous_question(p_conversation uuid, p_text text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_text text := btrim(coalesce(p_text, ''));
begin
  if auth.uid() is null then raise exception 'Потрібно увійти в акаунт'; end if;
  if public.is_blocked() then raise exception 'Ваш акаунт заблоковано'; end if;
  if not exists (select 1 from public.conversations where id = p_conversation and starosta_id = auth.uid()) then
    raise exception 'Лише староста цієї групи може ставити анонімні запитання';
  end if;
  if not public.is_conversation_member(p_conversation) then
    raise exception 'Ви не є учасником цієї групи';
  end if;
  if char_length(v_text) < 5 or char_length(v_text) > 500 then
    raise exception 'Текст має бути від 5 до 500 символів';
  end if;
  if exists (
    select 1 from public.anonymous_questions
    where conversation_id = p_conversation
      and (created_at at time zone 'Europe/Kyiv')::date = (now() at time zone 'Europe/Kyiv')::date
  ) then
    raise exception 'Сьогодні вже надіслано запитання. Спробуйте завтра';
  end if;
  insert into public.anonymous_questions (conversation_id, text) values (p_conversation, v_text);
end;
$$;
