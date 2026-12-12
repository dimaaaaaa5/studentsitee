-- Студенти можуть створювати спільноти. Автор автоматично стає її адміністратором.
alter table public.communities
  add column created_by uuid default auth.uid() references public.profiles (id) on delete set null;

create policy "communities: students create" on public.communities for insert to authenticated
  with check (created_by = auth.uid());
create policy "communities: creator delete" on public.communities for delete to authenticated
  using (created_by = auth.uid());

create or replace function public.add_community_creator()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.created_by is not null then
    insert into public.community_members (community_id, user_id, role)
    values (new.id, new.created_by, 'admin')
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger communities_add_creator
  after insert on public.communities
  for each row execute function public.add_community_creator();
