-- =====================================================================
-- LP Community — початкова схема бази даних (Supabase / PostgreSQL)
--
-- Як запустити: Supabase → SQL Editor → вставити весь файл → Run.
-- Файл можна запускати лише один раз на порожній проєкт.
--
-- Принципи:
--  * Браузер ходить у базу напряму (supabase-js + anon key), тому КОЖНА
--    таблиця має увімкнений RLS (Row Level Security) і явні правила.
--  * Користувачі — це auth.users (Supabase Auth). Публічні дані
--    користувача — у public.profiles (створюється автоматично тригером).
--  * Реєстрація дозволена лише з поштою @lpnu.ua (перевірка в базі).
--  * Ролі: student (усі), moderator і admin (персонал, який публікує
--    оголошення, керує спільнотами, матеріалами, розкладом і корпусами).
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. Спільні функції
-- ---------------------------------------------------------------------

-- Оновлює updated_at при кожній зміні рядка.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- 1. Групи та профілі
-- ---------------------------------------------------------------------

-- Академічні групи («СІ-11»). Потрібні для розкладу і навігації.
create table public.groups (
  code        text primary key,                       -- «СІ-11», завжди великими літерами
  institute   text not null,                          -- ключ з constants/university.js, напр. 'ikni'
  department  text,
  year        smallint check (year between 1 and 6),
  created_at  timestamptz not null default now(),
  constraint groups_code_upper check (code = upper(code))
);

create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null unique,
  first_name   text not null default '' check (char_length(first_name) <= 40),
  last_name    text not null default '' check (char_length(last_name) <= 40),
  institute    text not null default 'ikni',
  department   text not null default '',
  year         smallint not null default 1 check (year between 1 and 6),
  specialty    text not null default '' check (char_length(specialty) <= 120),
  group_code   text not null default '',               -- як вписав студент; збігається з groups.code
  bio          text not null default '' check (char_length(bio) <= 500),
  skills       text[] not null default '{}',
  interests    text[] not null default '{}',
  telegram     text not null default '' check (telegram = '' or telegram ~ '^@[A-Za-z0-9_]{4,32}$'),
  avatar_tone  text not null default 'violet',
  avatar_url   text,                                   -- публічне посилання з bucket «avatars»
  role         text not null default 'student' check (role in ('student', 'moderator', 'admin')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create index profiles_name_idx on public.profiles (last_name, first_name);
create index profiles_group_idx on public.profiles (group_code);

-- Чи є поточний користувач персоналом (moderator / admin).
-- security definer — щоб правила RLS могли читати profiles без рекурсії.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('moderator', 'admin')
  );
$$;

-- Нова реєстрація: перевіряємо домен пошти і створюємо профіль.
-- Ім'я та прізвище передаються з сайту в options.data під час signUp.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is null or lower(new.email) !~ '^[a-z0-9._%+-]+@lpnu\.ua$' then
    raise exception 'Реєстрація можлива лише з університетською поштою @lpnu.ua';
  end if;

  insert into public.profiles (id, email, first_name, last_name, avatar_tone)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_tone', 'violet')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ---------------------------------------------------------------------
-- 2. Оголошення
-- ---------------------------------------------------------------------

create table public.announcements (
  id            uuid primary key default gen_random_uuid(),
  category      text not null check (category in ('study', 'scholarships', 'events', 'work', 'tutoring', 'news', 'dorms', 'library')),
  title         text not null check (char_length(title) between 3 and 160),
  excerpt       text not null default '' check (char_length(excerpt) <= 300),
  body          text[] not null default '{}',          -- абзаци
  author_name   text not null,                         -- «Центр кар'єри»
  author_role   text not null default '',              -- «Офіційне джерело»
  author_type   text not null default 'official' check (author_type in ('official', 'company', 'student')),
  location      text,
  contact       text,
  deadline      timestamptz,
  pinned        boolean not null default false,
  views         integer not null default 0 check (views >= 0),
  published_at  timestamptz not null default now(),
  created_by    uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger announcements_updated_at before update on public.announcements
  for each row execute function public.set_updated_at();

create index announcements_published_idx on public.announcements (published_at desc);
create index announcements_category_idx on public.announcements (category);

-- Які оголошення студент уже переглянув (позначка «нове» і лічильник переглядів).
create table public.announcement_views (
  announcement_id  uuid not null references public.announcements (id) on delete cascade,
  user_id          uuid not null references public.profiles (id) on delete cascade,
  viewed_at        timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

-- Зареєструвати перегляд: лічильник +1 лише при першому перегляді студентом.
create or replace function public.register_announcement_view(p_announcement_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return;
  end if;
  insert into public.announcement_views (announcement_id, user_id)
  values (p_announcement_id, auth.uid())
  on conflict do nothing;
  if found then
    update public.announcements set views = views + 1 where id = p_announcement_id;
  end if;
end;
$$;


-- ---------------------------------------------------------------------
-- 3. Спільноти
-- ---------------------------------------------------------------------

create table public.communities (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique check (char_length(name) between 2 and 80),
  category      text not null check (category in ('code', 'tech', 'ai', 'business', 'design', 'sport', 'languages')),
  tone          text not null default 'primary',
  description   text not null default '' check (char_length(description) <= 300),
  about         text not null default '' check (char_length(about) <= 2000),
  tags          text[] not null default '{}',
  schedule      text,                                  -- «Щосереди о 17:30»
  location      text,
  contact       text,
  founded_year  smallint,
  created_at    timestamptz not null default now()
);

-- Учасники спільноти. Кількість учасників = count(*) тут.
create table public.community_members (
  community_id  uuid not null references public.communities (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  role          text not null default 'member' check (role in ('member', 'admin')),
  joined_at     timestamptz not null default now(),
  primary key (community_id, user_id)
);

create index community_members_user_idx on public.community_members (user_id);

create or replace function public.is_community_member(p_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.community_members
    where community_id = p_community_id and user_id = auth.uid()
  );
$$;

create or replace function public.is_community_admin(p_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.community_members
    where community_id = p_community_id and user_id = auth.uid() and role = 'admin'
  );
$$;

create table public.community_posts (
  id            uuid primary key default gen_random_uuid(),
  community_id  uuid not null references public.communities (id) on delete cascade,
  author_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  text          text not null check (char_length(text) between 1 and 2000),
  created_at    timestamptz not null default now()
);

create index community_posts_feed_idx on public.community_posts (community_id, created_at desc);

create table public.post_likes (
  post_id     uuid not null references public.community_posts (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (post_id, user_id)
);


-- ---------------------------------------------------------------------
-- 4. Навігація: корпуси, аудиторії, переходи, розклад
--    (створюється вже зараз, щоб події могли посилатися на аудиторію)
-- ---------------------------------------------------------------------

create table public.buildings (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,                    -- «1», «5», «Головний»
  name        text not null,                           -- «Головний корпус»
  address     text,
  lat         double precision check (lat between -90 and 90),
  lng         double precision check (lng between -180 and 180),
  created_at  timestamptz not null default now()
);

create table public.rooms (
  id           uuid primary key default gen_random_uuid(),
  building_id  uuid not null references public.buildings (id) on delete cascade,
  number       text not null,                          -- «210», «Актова зала»
  floor        smallint,
  kind         text not null default 'classroom' check (kind in ('classroom', 'lab', 'lecture_hall', 'library', 'office', 'other')),
  unique (building_id, number)
);

-- Граф переходів між корпусами для пошуку оптимального маршруту.
-- Кожен перехід задається в одному напрямку; для двостороннього — два рядки.
create table public.building_paths (
  from_building  uuid not null references public.buildings (id) on delete cascade,
  to_building    uuid not null references public.buildings (id) on delete cascade,
  walk_minutes   numeric(5, 1) not null check (walk_minutes > 0),
  distance_m     integer check (distance_m > 0),
  note           text,                                 -- «через двір», «підземний перехід»
  primary key (from_building, to_building),
  check (from_building <> to_building)
);

-- Пари в розкладі групи.
create table public.schedule_entries (
  id           uuid primary key default gen_random_uuid(),
  group_code   text not null references public.groups (code) on update cascade on delete cascade,
  weekday      smallint not null check (weekday between 1 and 7),     -- 1 = понеділок
  starts_at    time not null,
  ends_at      time not null,
  week_parity  text not null default 'all' check (week_parity in ('all', 'odd', 'even')),  -- чисельник / знаменник
  subject      text not null,
  kind         text not null default 'lecture' check (kind in ('lecture', 'practice', 'lab', 'seminar', 'exam', 'other')),
  teacher      text,
  room_id      uuid references public.rooms (id) on delete set null,
  valid_from   date,                                   -- межі семестру (необов'язково)
  valid_to     date,
  check (ends_at > starts_at),
  check (valid_to is null or valid_from is null or valid_to >= valid_from)
);

create index schedule_group_day_idx on public.schedule_entries (group_code, weekday, starts_at);


-- ---------------------------------------------------------------------
-- 5. Події
-- ---------------------------------------------------------------------

create table public.events (
  id              uuid primary key default gen_random_uuid(),
  type            text not null check (type in ('lecture', 'meetup', 'hackathon', 'workshop', 'official', 'community', 'sport', 'deadline')),
  title           text not null check (char_length(title) between 3 and 80),
  description     text not null default '' check (char_length(description) <= 500),
  starts_at       timestamptz not null,
  location        text not null,
  room_id         uuid references public.rooms (id) on delete set null,   -- для навігації «як дійти»
  organizer_name  text not null,
  community_id    uuid references public.communities (id) on delete set null,
  created_by      uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now()
);

create index events_starts_idx on public.events (starts_at);

-- «Я піду». Кількість учасників = count(*) тут.
create table public.event_attendees (
  event_id   uuid not null references public.events (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (event_id, user_id)
);

create index event_attendees_user_idx on public.event_attendees (user_id);


-- ---------------------------------------------------------------------
-- 6. Проєкти
-- ---------------------------------------------------------------------

create table public.projects (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 3 and 80),
  description  text not null check (char_length(description) between 20 and 160),
  details      text[] not null default '{}',           -- абзаци
  status       text not null default 'recruiting' check (status in ('recruiting', 'active', 'done')),
  tone         text not null default 'primary',
  skills       text[] not null default '{}',
  looking_for  text[] not null default '{}',
  max_members  smallint not null default 5 check (max_members between 2 and 20),
  owner_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

create index projects_updated_idx on public.projects (updated_at desc);

create table public.project_members (
  project_id  uuid not null references public.projects (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  role        text not null default 'Учасник' check (char_length(role) <= 60),
  joined_at   timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index project_members_user_idx on public.project_members (user_id);

-- Автор автоматично стає першим учасником проєкту.
create or replace function public.add_project_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.project_members (project_id, user_id, role)
  values (new.id, new.owner_id, 'Автор проєкту');
  return new;
end;
$$;

create trigger projects_add_owner
  after insert on public.projects
  for each row execute function public.add_project_owner();

-- Не пускати в заповнену або завершену команду.
create or replace function public.check_project_capacity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_max     smallint;
  v_status  text;
  v_owner   uuid;
  v_count   integer;
begin
  -- for update: два одночасні вступи не перевищать ліміт.
  select max_members, status, owner_id into v_max, v_status, v_owner
  from public.projects where id = new.project_id
  for update;

  if v_status = 'done' and new.user_id <> v_owner then
    raise exception 'Проєкт завершено';
  end if;

  select count(*) into v_count from public.project_members where project_id = new.project_id;
  if v_count >= v_max then
    raise exception 'Команда укомплектована';
  end if;
  return new;
end;
$$;

create trigger project_members_capacity
  before insert on public.project_members
  for each row execute function public.check_project_capacity();


-- ---------------------------------------------------------------------
-- 7. Навчальні матеріали
-- ---------------------------------------------------------------------

create table public.resources (
  id                uuid primary key default gen_random_uuid(),
  type              text not null check (type in ('notes', 'textbook', 'methodical', 'programming')),
  title             text not null,
  subject           text not null check (subject in ('math', 'physics', 'programming', 'web', 'databases', 'os', 'electrical', 'english', 'economics')),
  course            smallint check (course between 1 and 6),
  author            text not null default '',
  author_info       text not null default '',
  description       text not null default '',
  toc               text[] not null default '{}',      -- зміст
  pages             integer check (pages > 0),
  format            text,                              -- «PDF», «Друковане видання»
  level             text,                              -- для онлайн-ресурсів
  url               text,                              -- для онлайн-ресурсів
  file_path         text,                              -- файл у bucket «resources»
  downloads         integer not null default 0 check (downloads >= 0),
  rating            numeric(2, 1) check (rating between 0 and 5),
  copies_total      smallint check (copies_total >= 0),       -- підручники в бібліотеці
  copies_available  smallint check (copies_available >= 0),
  shelf             text,
  created_by        uuid default auth.uid() references public.profiles (id) on delete set null,
  updated_at        timestamptz not null default now(),
  check (copies_available is null or copies_total is null or copies_available <= copies_total)
);

create trigger resources_updated_at before update on public.resources
  for each row execute function public.set_updated_at();

create table public.saved_resources (
  user_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  resource_id  uuid not null references public.resources (id) on delete cascade,
  saved_at     timestamptz not null default now(),
  primary key (user_id, resource_id)
);

-- Бронювання підручника в бібліотеці.
create table public.book_reservations (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  resource_id  uuid not null references public.resources (id) on delete cascade,
  status       text not null default 'active' check (status in ('active', 'issued', 'cancelled', 'returned')),
  created_at   timestamptz not null default now()
);

-- Одна активна бронь на книгу в одного студента.
create unique index book_reservations_one_active_idx
  on public.book_reservations (user_id, resource_id) where status = 'active';


-- ---------------------------------------------------------------------
-- 8. Повідомлення
-- ---------------------------------------------------------------------

create table public.conversations (
  id          uuid primary key default gen_random_uuid(),
  type        text not null check (type in ('direct', 'group')),
  title       text,                                    -- лише для груп
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  check (type = 'group' or title is null)
);

create table public.conversation_members (
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  user_id          uuid not null references public.profiles (id) on delete cascade,
  last_read_at     timestamptz not null default now(),
  muted            boolean not null default false,
  joined_at        timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index conversation_members_user_idx on public.conversation_members (user_id);

create table public.messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations (id) on delete cascade,
  author_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  text             text not null check (char_length(text) between 1 and 4000),
  sent_at          timestamptz not null default now()
);

create index messages_conversation_idx on public.messages (conversation_id, sent_at);

create or replace function public.is_conversation_member(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = p_conversation_id and user_id = auth.uid()
  );
$$;

-- Відкрити (або створити) особисту розмову з іншим студентом. Повертає id розмови.
-- Сайт викликає: supabase.rpc('start_direct_conversation', { p_other_user: id })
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
  if p_other_user = v_me then
    raise exception 'Не можна написати самому собі';
  end if;
  if not exists (select 1 from public.profiles where id = p_other_user) then
    raise exception 'Студента не знайдено';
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


-- ---------------------------------------------------------------------
-- 9. Сповіщення і відгуки
-- ---------------------------------------------------------------------

create table public.notifications (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  kind         text not null check (kind in ('deadline', 'event', 'announcement', 'community', 'project', 'message', 'system')),
  important    boolean not null default false,
  title        text not null,
  text         text not null default '',
  target_type  text check (target_type in ('announcement', 'event', 'community', 'project', 'resource')),
  target_id    uuid,
  read_at      timestamptz,
  created_at   timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);

create table public.feedback (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid default auth.uid() references public.profiles (id) on delete set null,
  text        text not null check (char_length(text) between 10 and 1000),
  created_at  timestamptz not null default now()
);


-- =====================================================================
-- 10. Права доступу (RLS)
-- =====================================================================

alter table public.groups               enable row level security;
alter table public.profiles             enable row level security;
alter table public.announcements        enable row level security;
alter table public.announcement_views   enable row level security;
alter table public.communities          enable row level security;
alter table public.community_members    enable row level security;
alter table public.community_posts      enable row level security;
alter table public.post_likes           enable row level security;
alter table public.buildings            enable row level security;
alter table public.rooms                enable row level security;
alter table public.building_paths       enable row level security;
alter table public.schedule_entries     enable row level security;
alter table public.events               enable row level security;
alter table public.event_attendees      enable row level security;
alter table public.projects             enable row level security;
alter table public.project_members      enable row level security;
alter table public.resources            enable row level security;
alter table public.saved_resources      enable row level security;
alter table public.book_reservations    enable row level security;
alter table public.conversations        enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages             enable row level security;
alter table public.notifications        enable row level security;
alter table public.feedback             enable row level security;

-- Неувійшлі відвідувачі (anon) не бачать нічого: усі правила нижче — для authenticated.
revoke all on all tables in schema public from anon;

-- ---------- Довідники персоналу: групи, корпуси, аудиторії, переходи, розклад ----------
-- Читають усі студенти, змінює лише персонал.
create policy "groups: read"        on public.groups           for select to authenticated using (true);
create policy "groups: staff write" on public.groups           for all    to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "buildings: read"        on public.buildings     for select to authenticated using (true);
create policy "buildings: staff write" on public.buildings     for all    to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "rooms: read"        on public.rooms             for select to authenticated using (true);
create policy "rooms: staff write" on public.rooms             for all    to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "paths: read"        on public.building_paths    for select to authenticated using (true);
create policy "paths: staff write" on public.building_paths    for all    to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "schedule: read"        on public.schedule_entries for select to authenticated using (true);
create policy "schedule: staff write" on public.schedule_entries for all    to authenticated using (public.is_staff()) with check (public.is_staff());

-- ---------- Профілі ----------
-- Профілі бачать усі студенти (для пошуку співрозмовників і команд).
create policy "profiles: read" on public.profiles for select to authenticated using (true);
-- Редагувати можна лише свій профіль…
create policy "profiles: update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
-- …і лише ці поля (роль та пошту студент змінити не може).
revoke update on public.profiles from authenticated;
grant update (first_name, last_name, institute, department, year, specialty, group_code, bio, skills, interests, telegram, avatar_tone, avatar_url)
  on public.profiles to authenticated;

-- ---------- Оголошення ----------
create policy "announcements: read"        on public.announcements for select to authenticated using (true);
create policy "announcements: staff write" on public.announcements for all    to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "announcement_views: own" on public.announcement_views for select to authenticated using (user_id = auth.uid());
-- Запис переглядів — лише через функцію register_announcement_view.

-- ---------- Спільноти ----------
create policy "communities: read"        on public.communities for select to authenticated using (true);
create policy "communities: staff write" on public.communities for all    to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "communities: admin update" on public.communities for update to authenticated
  using (public.is_community_admin(id)) with check (public.is_community_admin(id));

create policy "community_members: read" on public.community_members for select to authenticated using (true);
-- Вступити можна лише самому і лише як звичайний учасник.
create policy "community_members: join" on public.community_members for insert to authenticated
  with check (user_id = auth.uid() and role = 'member');
create policy "community_members: leave" on public.community_members for delete to authenticated
  using (user_id = auth.uid() or public.is_community_admin(community_id) or public.is_staff());
create policy "community_members: staff manage" on public.community_members for update to authenticated
  using (public.is_staff()) with check (public.is_staff());

create policy "community_posts: read" on public.community_posts for select to authenticated using (true);
-- Писати пост можуть лише учасники спільноти.
create policy "community_posts: write as member" on public.community_posts for insert to authenticated
  with check (author_id = auth.uid() and public.is_community_member(community_id));
create policy "community_posts: delete" on public.community_posts for delete to authenticated
  using (author_id = auth.uid() or public.is_community_admin(community_id) or public.is_staff());

create policy "post_likes: read"   on public.post_likes for select to authenticated using (true);
create policy "post_likes: like"   on public.post_likes for insert to authenticated with check (user_id = auth.uid());
create policy "post_likes: unlike" on public.post_likes for delete to authenticated using (user_id = auth.uid());

-- ---------- Події ----------
create policy "events: read" on public.events for select to authenticated using (true);
-- Створити подію може будь-який студент (тип «Дедлайн» — лише персонал).
create policy "events: create" on public.events for insert to authenticated
  with check (created_by = auth.uid() and (type <> 'deadline' or public.is_staff()));
create policy "events: edit own" on public.events for update to authenticated
  using (created_by = auth.uid() or public.is_staff()) with check (created_by = auth.uid() or public.is_staff());
create policy "events: delete own" on public.events for delete to authenticated
  using (created_by = auth.uid() or public.is_staff());

create policy "event_attendees: read"  on public.event_attendees for select to authenticated using (true);
create policy "event_attendees: going" on public.event_attendees for insert to authenticated with check (user_id = auth.uid());
create policy "event_attendees: leave" on public.event_attendees for delete to authenticated using (user_id = auth.uid());

-- ---------- Проєкти ----------
create policy "projects: read"   on public.projects for select to authenticated using (true);
create policy "projects: create" on public.projects for insert to authenticated with check (owner_id = auth.uid());
create policy "projects: edit own" on public.projects for update to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "projects: delete own" on public.projects for delete to authenticated
  using (owner_id = auth.uid() or public.is_staff());

create policy "project_members: read" on public.project_members for select to authenticated using (true);
-- Приєднатися може сам студент (місця і статус перевіряє тригер).
create policy "project_members: join" on public.project_members for insert to authenticated
  with check (user_id = auth.uid() and role = 'Учасник');
-- Вийти може сам учасник; автор може прибрати будь-кого, крім себе.
create policy "project_members: leave" on public.project_members for delete to authenticated
  using (
    (user_id = auth.uid() and not exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()))
    or exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid() and user_id <> auth.uid())
  );

-- ---------- Матеріали ----------
create policy "resources: read"        on public.resources for select to authenticated using (true);
create policy "resources: staff write" on public.resources for all    to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "saved_resources: own" on public.saved_resources for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "reservations: read own"  on public.book_reservations for select to authenticated using (user_id = auth.uid() or public.is_staff());
create policy "reservations: reserve"   on public.book_reservations for insert to authenticated with check (user_id = auth.uid() and status = 'active');
create policy "reservations: staff manage" on public.book_reservations for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy "reservations: cancel own" on public.book_reservations for delete to authenticated
  using (user_id = auth.uid() and status = 'active');

-- ---------- Повідомлення ----------
-- Розмови й повідомлення бачать лише учасники розмови.
create policy "conversations: members read" on public.conversations for select to authenticated
  using (public.is_conversation_member(id));
-- Створення — лише через start_direct_conversation (прямих insert немає).

create policy "conversation_members: read" on public.conversation_members for select to authenticated
  using (public.is_conversation_member(conversation_id));
-- Власні налаштування розмови: «прочитано» і «без звуку».
create policy "conversation_members: update own" on public.conversation_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke update on public.conversation_members from authenticated;
grant update (last_read_at, muted) on public.conversation_members to authenticated;
-- Вийти з розмови (видалити її у себе).
create policy "conversation_members: leave" on public.conversation_members for delete to authenticated
  using (user_id = auth.uid());

create policy "messages: members read" on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id));
create policy "messages: members send" on public.messages for insert to authenticated
  with check (author_id = auth.uid() and public.is_conversation_member(conversation_id));
create policy "messages: delete own" on public.messages for delete to authenticated
  using (author_id = auth.uid());

-- ---------- Сповіщення ----------
create policy "notifications: read own" on public.notifications for select to authenticated using (user_id = auth.uid());
-- Студент може лише позначити сповіщення прочитаним.
create policy "notifications: mark read" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;
-- Створює сповіщення персонал (або сервер із service_role, який обходить RLS).
create policy "notifications: staff send" on public.notifications for insert to authenticated with check (public.is_staff());

-- ---------- Відгуки ----------
create policy "feedback: send"       on public.feedback for insert to authenticated with check (user_id = auth.uid());
create policy "feedback: staff read" on public.feedback for select to authenticated using (public.is_staff());


-- =====================================================================
-- 11. Сховище файлів (Storage)
-- =====================================================================

-- Фото профілів: публічні для перегляду, завантажує лише власник
-- у свою папку: avatars/<user_id>/avatar.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Файли матеріалів (конспекти, методички): читають студенти, завантажує персонал.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resources', 'resources', false, 52428800, array['application/pdf'])
on conflict (id) do nothing;

create policy "avatars: read" on storage.objects for select
  using (bucket_id = 'avatars');
create policy "avatars: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "resources files: read" on storage.objects for select to authenticated
  using (bucket_id = 'resources');
create policy "resources files: staff write" on storage.objects for all to authenticated
  using (bucket_id = 'resources' and public.is_staff())
  with check (bucket_id = 'resources' and public.is_staff());


-- =====================================================================
-- 12. Realtime: нові повідомлення і сповіщення приходять одразу
-- =====================================================================

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.notifications;
