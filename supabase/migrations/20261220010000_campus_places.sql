create table if not exists campus_places (
  id text primary key,
  short text not null,
  name text not null,
  address text not null default 'Львів',
  lat double precision not null,
  lng double precision not null,
  category text not null default 'other',
  custom_category_label text default '',
  nearest_stop text default 'Див. на карті',
  routes jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

alter table campus_places enable row level security;

create policy "Anyone can read campus_places"
  on campus_places for select using (true);

create policy "Authenticated can insert campus_places"
  on campus_places for insert to authenticated with check (true);

create policy "Authenticated can delete campus_places"
  on campus_places for delete to authenticated using (true);