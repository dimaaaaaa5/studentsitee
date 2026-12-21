-- Extend existing reports without changing board report IDs or their history.
begin;

alter table public.reports
  alter column post_id drop not null,
  add column project_id uuid references public.projects (id) on delete cascade,
  add column event_id uuid references public.events (id) on delete cascade,
  add constraint reports_one_target check (num_nonnulls(post_id, project_id, event_id) = 1),
  add unique (project_id, reporter_id),
  add unique (event_id, reporter_id);

-- The database supplies reporter, status, ID and submission time.
revoke insert on public.reports from authenticated;
grant insert (post_id, project_id, event_id, reason, description) on public.reports to authenticated;

alter policy "reports: send" on public.reports
  with check (
    reporter_id = auth.uid() and status = 'new'
    and (reason <> 'other' or char_length(btrim(coalesce(description, ''))) >= 5)
    and (
      exists (select 1 from public.board_posts p
              where p.id = reports.post_id and p.author_id <> auth.uid())
      or exists (select 1 from public.projects p
                 where p.id = reports.project_id and p.owner_id <> auth.uid())
      or exists (select 1 from public.events e
                 where e.id = reports.event_id and e.created_by <> auth.uid() and e.type <> 'deadline')
    )
  );

commit;
