create extension if not exists vector;

create function gen_invite_code() returns text
language plpgsql volatile as $$
declare
  v_code text;
begin
  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from teams where invite_code = v_code);
  end loop;
  return v_code;
end;
$$;

create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique default gen_invite_code(),
  created_at timestamptz default now()
);

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  team_id uuid references teams on delete set null,
  full_name text not null,
  role text default 'member' check (role in ('member', 'lead')),
  avatar_url text,
  created_at timestamptz default now()
);

create table checkins (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  date date not null default current_date,
  ai_status text default 'pending' check (ai_status in ('pending', 'done', 'failed')),
  created_at timestamptz default now(),
  unique (user_id, date)
);

create table checkin_items (
  id uuid primary key default gen_random_uuid(),
  checkin_id uuid not null references checkins on delete cascade,
  team_id uuid not null references teams on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  kind text not null check (kind in ('done', 'planned', 'blocker')),
  content text not null,
  embedding vector(768),
  created_at timestamptz default now()
);

create table duplicate_alerts (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  item_a uuid not null references checkin_items on delete cascade,
  item_b uuid not null references checkin_items on delete cascade,
  similarity real not null,
  ai_explanation text,
  status text default 'open' check (status in ('open', 'confirmed', 'false_positive')),
  created_at timestamptz default now(),
  check (item_a <> item_b),
  unique (item_a, item_b)
);

create table decisions (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  author_id uuid references profiles on delete set null,
  source_checkin_id uuid references checkins on delete set null,
  summary text not null,
  created_at timestamptz default now()
);

create table catchup_cache (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  date_from date not null,
  date_to date not null,
  result jsonb not null,
  created_at timestamptz default now()
);

create table rate_limit_events (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  key text not null,
  created_at timestamptz not null default now()
);

create index checkins_team_date_idx on checkins (team_id, date desc);
create index checkin_items_checkin_idx on checkin_items (checkin_id);
create index checkin_items_team_created_idx on checkin_items (team_id, created_at desc);
create index checkin_items_embedding_idx on checkin_items using hnsw (embedding vector_cosine_ops);
create index duplicate_alerts_team_status_idx on duplicate_alerts (team_id, status);
create index decisions_team_created_idx on decisions (team_id, created_at desc);
create index catchup_cache_lookup_idx on catchup_cache (user_id, date_from, date_to, created_at desc);
create index rate_limit_events_lookup_idx on rate_limit_events (user_id, key, created_at desc);
create index profiles_team_idx on profiles (team_id);
