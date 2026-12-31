-- 0076: responder una molestia solo con mensaje, como PRIMERA cosa de la conexión (con la 0074 fallaba justo así, y después no).
\set ON_ERROR_STOP on
create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u::text, true); perform set_config('role', 'authenticated', true); end $$;
do $$ declare a uuid := '00000000-0000-0000-0000-00000000000a'; jeff uuid := '00000000-0000-0000-0000-0000000000f0'; ws uuid; ca uuid; r1 uuid; bad text := ''; t text;
begin
  select workspace_id, id into ws, ca from clients where profile_id = a; delete from pain_reports;
  insert into pain_reports (workspace_id, client_id, exercise_name, area, level) values (ws, ca, 'PN', 'hombro', 1) returning id into r1;
  perform pg_temp.as_user(jeff);
  begin perform public.resolve_pain(r1, null, 'Baja el peso'); exception when others then bad := bad || ' [' || sqlerrm || ']'; end;
  perform set_config('role', 'none', true); select status || coalesce(coach_note, '') into t from pain_reports where id = r1; if t <> 'resolvedBaja el peso' then bad := bad || ' [no quedó respondida]'; end if;
  delete from pain_reports; raise notice 'RESULTADO ATAQUES RESPONDER MOLESTIA: %', coalesce(nullif(bad, ''), 'ninguno');
end $$;
