create table public.content_ratings (
  id          uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('project', 'announcement')),
  target_id   uuid not null,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  rating      smallint not null check (rating between 1 and 5),
  created_at  timestamptz not null default now(),
  unique (target_type, target_id, user_id)
);

alter table public.content_ratings enable row level security;

revoke all on public.content_ratings from public, anon, authenticated;

create function public.get_content_ratings(p_target_type text, p_target_ids uuid[])
returns table (target_id uuid, average_rating numeric, rating_count bigint, my_rating smallint)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.target_id,
    round(avg(r.rating)::numeric, 1),
    count(*),
    max(r.rating) filter (where r.user_id = auth.uid())
  from public.content_ratings r
  where p_target_type in ('project', 'announcement')
    and r.target_type = p_target_type
    and r.target_id = any(coalesce(p_target_ids, '{}'::uuid[]))
  group by r.target_id;
$$;

revoke all on function public.get_content_ratings(text, uuid[]) from public;
grant execute on function public.get_content_ratings(text, uuid[]) to authenticated;

create function public.rate_content(p_target_type text, p_target_id uuid, p_rating smallint)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Потрібно увійти.' using errcode = '42501';
  end if;
  if p_target_type = 'project' then
    if not exists (select 1 from public.projects where id = p_target_id) then
      raise exception 'Проєкт не знайдено.' using errcode = 'P0002';
    end if;
  elsif p_target_type = 'announcement' then
    if not exists (select 1 from public.announcements where id = p_target_id) then
      raise exception 'Оголошення не знайдено.' using errcode = 'P0002';
    end if;
  else
    raise exception 'Непідтримуваний тип матеріалу.' using errcode = '22023';
  end if;
  if p_rating is null or p_rating not between 1 and 5 then
    raise exception 'Оцінка має бути від 1 до 5.' using errcode = '22023';
  end if;

  insert into public.content_ratings (target_type, target_id, user_id, rating)
  values (p_target_type, p_target_id, auth.uid(), p_rating)
  on conflict (target_type, target_id, user_id) do update set rating = excluded.rating;
end;
$$;

revoke all on function public.rate_content(text, uuid, smallint) from public;
grant execute on function public.rate_content(text, uuid, smallint) to authenticated;

create function public.delete_content_ratings_for_target()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.content_ratings
  where target_type = tg_argv[0] and target_id = old.id;
  return old;
end;
$$;

create trigger projects_delete_ratings
  after delete on public.projects
  for each row execute function public.delete_content_ratings_for_target('project');
create trigger announcements_delete_ratings
  after delete on public.announcements
  for each row execute function public.delete_content_ratings_for_target('announcement');
