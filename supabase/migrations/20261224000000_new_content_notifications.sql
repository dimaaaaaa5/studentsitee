-- Нові події → усім студентам, крім автора.
create or replace function public.notify_event_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify(
    p.id,
    'event',
    'Нова подія',
    format('«%s» — %s, %s.', new.title,
      to_char(new.starts_at at time zone 'Europe/Kyiv', 'DD.MM, HH24:MI'),
      new.location),
    'event',
    new.id
  )
  from public.profiles p;
  return new;
end;
$$;

create trigger events_notify_created
  after insert on public.events
  for each row execute function public.notify_event_created();

-- Нові проєкти → усім студентам, крім автора.
create or replace function public.notify_project_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.notify(
    p.id,
    'project',
    'Новий проєкт',
    format('«%s» — %s', new.title, new.description),
    'project',
    new.id
  )
  from public.profiles p;
  return new;
end;
$$;

create trigger projects_notify_created
  after insert on public.projects
  for each row execute function public.notify_project_created();
