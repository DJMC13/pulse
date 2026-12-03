create function current_team_id() returns uuid
language sql stable security definer set search_path = public as $$
  select team_id from profiles where id = auth.uid()
$$;

create function current_user_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

alter table teams enable row level security;
alter table profiles enable row level security;
alter table checkins enable row level security;
alter table checkin_items enable row level security;
alter table duplicate_alerts enable row level security;
alter table decisions enable row level security;
alter table catchup_cache enable row level security;
alter table rate_limit_events enable row level security;

create policy teams_select on teams for select to authenticated
  using (id = current_team_id());

create policy profiles_select on profiles for select to authenticated
  using (id = auth.uid() or team_id = current_team_id());

create policy profiles_update_self on profiles for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and team_id is not distinct from current_team_id()
    and role is not distinct from current_user_role()
  );

create policy checkins_select on checkins for select to authenticated
  using (team_id = current_team_id());
create policy checkins_insert on checkins for insert to authenticated
  with check (user_id = auth.uid() and team_id = current_team_id());
create policy checkins_update on checkins for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and team_id = current_team_id());
create policy checkins_delete on checkins for delete to authenticated
  using (user_id = auth.uid());

create policy checkin_items_select on checkin_items for select to authenticated
  using (team_id = current_team_id());
create policy checkin_items_insert on checkin_items for insert to authenticated
  with check (
    user_id = auth.uid()
    and team_id = current_team_id()
    and exists (
      select 1 from checkins c
      where c.id = checkin_id and c.user_id = auth.uid() and c.team_id = checkin_items.team_id
    )
  );
create policy checkin_items_update on checkin_items for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and team_id = current_team_id());
create policy checkin_items_delete on checkin_items for delete to authenticated
  using (user_id = auth.uid());

create policy duplicate_alerts_select on duplicate_alerts for select to authenticated
  using (team_id = current_team_id());

create policy decisions_select on decisions for select to authenticated
  using (team_id = current_team_id());

create policy catchup_cache_select on catchup_cache for select to authenticated
  using (user_id = auth.uid());

create function create_team(p_name text, p_full_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_team uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if current_team_id() is not null then
    raise exception 'already_in_team' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_name), '') = '' or coalesce(trim(p_full_name), '') = '' then
    raise exception 'invalid_input' using errcode = 'P0001';
  end if;

  insert into teams (name) values (trim(p_name)) returning id into v_team;

  insert into profiles (id, team_id, full_name, role)
  values (auth.uid(), v_team, trim(p_full_name), 'lead')
  on conflict (id) do update
    set team_id = excluded.team_id, full_name = excluded.full_name, role = 'lead';

  return v_team;
end;
$$;

create function join_team(p_code text, p_full_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_team uuid;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if current_team_id() is not null then
    raise exception 'already_in_team' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_full_name), '') = '' then
    raise exception 'invalid_input' using errcode = 'P0001';
  end if;

  select id into v_team from teams where invite_code = upper(trim(p_code));
  if v_team is null then
    raise exception 'invalid_invite_code' using errcode = 'P0001';
  end if;

  insert into profiles (id, team_id, full_name, role)
  values (auth.uid(), v_team, trim(p_full_name), 'member')
  on conflict (id) do update
    set team_id = excluded.team_id, full_name = excluded.full_name, role = 'member';

  return v_team;
end;
$$;

create function is_weekend(p_date date) returns boolean
language sql immutable as $$
  select extract(isodow from p_date) >= 6
$$;

create function get_streaks() returns table (user_id uuid, streak int)
language plpgsql stable security definer set search_path = public as $$
declare
  v_team uuid := current_team_id();
  v_member uuid;
  v_day date;
  v_count int;
begin
  if v_team is null then
    return;
  end if;

  for v_member in select p.id from profiles p where p.team_id = v_team loop
    v_count := 0;
    v_day := current_date;
    while is_weekend(v_day) loop v_day := v_day - 1; end loop;

    if not exists (select 1 from checkins c where c.user_id = v_member and c.date = v_day) then
      v_day := v_day - 1;
      while is_weekend(v_day) loop v_day := v_day - 1; end loop;
    end if;

    while exists (select 1 from checkins c where c.user_id = v_member and c.date = v_day) loop
      v_count := v_count + 1;
      v_day := v_day - 1;
      while is_weekend(v_day) loop v_day := v_day - 1; end loop;
    end loop;

    user_id := v_member;
    streak := v_count;
    return next;
  end loop;
end;
$$;

create function match_items(
  query_embedding vector(768), p_team uuid, p_exclude_user uuid,
  p_since timestamptz, p_threshold float, p_limit int
) returns table (id uuid, user_id uuid, content text, similarity float)
language sql stable as $$
  select ci.id, ci.user_id, ci.content,
         1 - (ci.embedding <=> query_embedding) as similarity
  from checkin_items ci
  where ci.team_id = p_team
    and ci.user_id <> p_exclude_user
    and ci.kind in ('planned', 'done')
    and ci.created_at >= p_since
    and ci.embedding is not null
    and 1 - (ci.embedding <=> query_embedding) >= p_threshold
  order by ci.embedding <=> query_embedding
  limit p_limit;
$$;

create function hit_rate_limit(p_user uuid, p_key text, p_max int, p_window_seconds int) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_count int;
begin
  delete from rate_limit_events where user_id = p_user and created_at < now() - interval '1 day';

  select count(*) into v_count from rate_limit_events
  where user_id = p_user and key = p_key
    and created_at >= now() - make_interval(secs => p_window_seconds);

  if v_count >= p_max then
    return false;
  end if;

  insert into rate_limit_events (user_id, key) values (p_user, p_key);
  return true;
end;
$$;

revoke all on function create_team(text, text) from public, anon;
revoke all on function join_team(text, text) from public, anon;
revoke all on function get_streaks() from public, anon;
revoke all on function match_items(vector, uuid, uuid, timestamptz, float, int) from public, anon, authenticated;
revoke all on function hit_rate_limit(uuid, text, int, int) from public, anon, authenticated;

grant execute on function create_team(text, text) to authenticated;
grant execute on function join_team(text, text) to authenticated;
grant execute on function get_streaks() to authenticated;
grant execute on function current_team_id() to authenticated;
grant execute on function match_items(vector, uuid, uuid, timestamptz, float, int) to service_role;
grant execute on function hit_rate_limit(uuid, text, int, int) to service_role;
