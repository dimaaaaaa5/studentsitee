-- Розмір команди проєкту: до 50 осіб (було до 20).
alter table public.projects drop constraint if exists projects_max_members_check;
alter table public.projects add constraint projects_max_members_check check (max_members between 2 and 50);
