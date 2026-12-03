alter table checkin_items
  add column if not exists status text not null default 'todo'
  check (status in ('todo', 'in_progress', 'done'));

create table messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references teams on delete cascade,
  author_id uuid not null references profiles on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  mentions uuid[] not null default '{}',
  alert_id uuid references duplicate_alerts on delete set null,
  created_at timestamptz not null default now()
);

create index messages_team_created_idx on messages (team_id, created_at desc);

alter table messages enable row level security;

create policy messages_select on messages for select to authenticated
  using (team_id = current_team_id());

create policy messages_insert on messages for insert to authenticated
  with check (team_id = current_team_id() and author_id = auth.uid());

alter publication supabase_realtime add table messages;
