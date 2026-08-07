-- Run this in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query)

create table if not exists profiles (
  code text primary key,
  name text,
  avatar text,
  city text,
  tz numeric default 0,
  status text default 'online',
  mood text,
  updated_at timestamptz default now()
);

create table if not exists pairings (
  code text primary key,
  partner_code text,
  updated_at timestamptz default now()
);

create table if not exists messages (
  id bigserial primary key,
  pair_id text not null,
  from_code text not null,
  text text not null,
  time text not null,
  created_at timestamptz default now()
);

create table if not exists updates (
  id bigserial primary key,
  pair_id text not null,
  from_code text not null,
  avatar text,
  text text not null,
  time text not null,
  created_at timestamptz default now()
);

create table if not exists hearts (
  id bigserial primary key,
  pair_id text not null,
  from_code text not null,
  created_at timestamptz default now()
);

-- Row Level Security
-- NOTE: this app has no login system -- "auth" is just knowing a random 6-character
-- pair code. These policies make the tables readable/writable by anyone with your
-- Supabase anon key (i.e. anyone using the deployed site). That's fine for a small
-- private project between two people, but don't put anything sensitive in it.

alter table profiles enable row level security;
alter table pairings enable row level security;
alter table messages enable row level security;
alter table updates enable row level security;
alter table hearts enable row level security;

create policy "public read profiles" on profiles for select using (true);
create policy "public write profiles" on profiles for insert with check (true);
create policy "public update profiles" on profiles for update using (true);

create policy "public read pairings" on pairings for select using (true);
create policy "public write pairings" on pairings for insert with check (true);
create policy "public update pairings" on pairings for update using (true);

create policy "public read messages" on messages for select using (true);
create policy "public write messages" on messages for insert with check (true);

create policy "public read updates" on updates for select using (true);
create policy "public write updates" on updates for insert with check (true);

create policy "public read hearts" on hearts for select using (true);
create policy "public write hearts" on hearts for insert with check (true);

-- Enable realtime so messages/updates/hearts push to both devices instantly
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table updates;
alter publication supabase_realtime add table hearts;
