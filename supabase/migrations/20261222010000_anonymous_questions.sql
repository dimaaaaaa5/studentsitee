-- Анонімні запитання груп. Автор НЕ зберігається.
create table if not exists public.starostas (
  user_id uuid primary key references public.profiles(id) on delete cascade
);

create table if not exists public.anonymous_questions (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  text text not null check (char_length(text) between 5 and 500),
  created_at timestamptz not null default now()
);
create index if not exists anonymous_questions_conv_idx on public.anonymous_questions (conversation_id, created_at desc);

alter table public.starostas enable row level security;
alter table public.anonymous_questions enable row level security;

create policy starostas_read on public.starostas for select to authenticated
  using (user_id = auth.uid() or public.is_staff());
create policy starostas_staff_all on public.starostas for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy anon_q_read on public.anonymous_questions for select to authenticated
  using (public.is_conversation_member(conversation_id) or public.is_staff());
create policy anon_q_staff_delete on public.anonymous_questions for delete to authenticated
  using (public.is_staff());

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
  if not exists (select 1 from public.starostas where user_id = auth.uid()) then
    raise exception 'Лише староста може ставити анонімні запитання';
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

revoke all on function public.ask_anonymous_question(uuid, text) from public;
grant execute on function public.ask_anonymous_question(uuid, text) to authenticated;

-- Видати тег старости:
-- insert into public.starostas (user_id) select id from public.profiles where email = 'пошта@lpnu.ua';
