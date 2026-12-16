create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

drop policy if exists "resources: staff write" on public.resources;
create policy "resources: admin write" on public.resources for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "resources files: staff write" on storage.objects;
create policy "resources files: admin write" on storage.objects for all to authenticated
  using (bucket_id = 'resources' and public.is_admin())
  with check (bucket_id = 'resources' and public.is_admin());
