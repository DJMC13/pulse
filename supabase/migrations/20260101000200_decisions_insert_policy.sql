create policy decisions_insert_manual on decisions
  for insert to authenticated
  with check (
    team_id = current_team_id()
    and author_id = auth.uid()
    and source_checkin_id is null
  );
