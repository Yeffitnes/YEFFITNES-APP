-- 0074: "Me duele". Aislamiento entre clientes y coaches, y que cambiar el ejercicio no pierda ni mezcle nada.
\set ON_ERROR_STOP on
create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u::text, true); perform set_config('role', 'authenticated', true); end $$;
create or replace function pg_temp.reset() returns void language plpgsql as $$ begin perform set_config('role', 'none', true); perform set_config('request.jwt.claim.sub', '', true); end $$;
create or replace function pg_temp.fails(q text) returns boolean language plpgsql as $$ begin execute q; return false; exception when others then return true; end $$;
do $$ declare
  jeff uuid := '00000000-0000-0000-0000-0000000000f0'; o uuid := '00000000-0000-0000-0000-0000000000f1'; a uuid := '00000000-0000-0000-0000-00000000000a'; b uuid := '00000000-0000-0000-0000-00000000000b';
  ws uuid; ca uuid; e1 uuid; e2 uuid; e3 uuid; et uuid; pl uuid; d1 uuid; d2 uuid; i1 uuid; i2 uuid; i3 uuid; lid uuid; r1 uuid; r2 uuid; n int; t text; bad text := ''; x record;
begin
  perform pg_temp.reset(); select workspace_id, id into ws, ca from clients where profile_id = a;
  update clients set status = 'active', plan_id = (select id from plans where workspace_id = ws and 'training' = any(features) limit 1) where id = ca;
  delete from pain_reports; delete from push_subscriptions where endpoint like 'https://test.push/pn-%';
  insert into push_subscriptions (endpoint, profile_id, workspace_id, p256dh, auth) values ('https://test.push/pn-jeff', jeff, ws, 'k', 'x'), ('https://test.push/pn-a', a, ws, 'k', 'x');
  insert into exercises (workspace_id, name, category) values (ws, 'PN Sentadilla', 'upper') returning id into e1; insert into exercises (workspace_id, name, category) values (ws, 'PN Prensa', 'upper') returning id into e2;
  insert into exercises (workspace_id, name, category) values (ws, 'PN Curl', 'upper') returning id into e3; insert into exercises (workspace_id, name, category, sugg_seconds) values (ws, 'PN Plancha', 'upper', 90) returning id into et;
  update training_plans set status = 'finished' where client_id = ca and status = 'active';
  insert into training_plans (workspace_id, client_id, name, status, starts_on) values (ws, ca, 'PN plan', 'active', current_date - 30) returning id into pl;
  insert into plan_days (workspace_id, client_id, plan_id, weekday, name) values (ws, ca, pl, 1, 'PN A') returning id into d1; insert into plan_days (workspace_id, client_id, plan_id, weekday, name) values (ws, ca, pl, 3, 'PN B') returning id into d2;
  insert into plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps, rest_seconds, target_weight, superset_next) values (ws, ca, d1, e1, 0, 4, '8-10', 90, 60, true) returning id into i1;
  insert into plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps) values (ws, ca, d1, e3, 1, 3, '12') returning id into i2;
  insert into plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps, target_weight) values (ws, ca, d2, e1, 0, 3, '12', 40) returning id into i3;
  delete from workout_logs where client_id = ca and log_date = (now() at time zone 'America/Bogota')::date;
  insert into workout_logs (workspace_id, client_id, log_date, plan_day_id) values (ws, ca, (now() at time zone 'America/Bogota')::date, d1) returning id into lid;
  insert into set_logs (workspace_id, client_id, workout_log_id, plan_item_id, exercise_name, set_number, kind, reps, weight) values (ws, ca, lid, i1, 'PN Sentadilla', 1, 'work', 8, 60);

  perform pg_temp.as_user(b);
  if not pg_temp.fails(format('select public.report_pain(%L, %L, 2)', i1, 'rodilla')) then bad := bad || ' [B avisó en el plan de A]'; end if;
  perform pg_temp.as_user(a);
  if not pg_temp.fails(format('select public.report_pain(%L, %L, 2)', i1, 'nariz')) or not pg_temp.fails(format('select public.report_pain(%L, %L, 9)', i1, 'rodilla')) then bad := bad || ' [zona o nivel inventado]'; end if;
  if not pg_temp.fails(format('insert into public.pain_reports (workspace_id, client_id, exercise_name, area, level) values (%L, %L, %L, %L, 1)', ws, ca, 'x', 'rodilla')) then bad := bad || ' [escritura directa]'; end if;
  r1 := public.report_pain(i1, 'rodilla', 1, '  al   bajar ');
  if (select note || level from pain_reports where id = r1) <> 'al bajar1' then bad := bad || ' [no quedó bien]'; end if;
  select count(*) filter (where endpoint = 'https://test.push/pn-jeff') into n from public.pain_coach_targets(r1); if n <> 1 then bad := bad || ' [Yeff no se enteró]'; end if;
  select count(*) into n from public.pain_coach_targets(r1); if n <> 0 then bad := bad || ' [avisó dos veces]'; end if;
  if public.report_pain(i1, 'rodilla', 1, null) <> r1 then bad := bad || ' [duplicó el reporte]'; end if;
  select count(*) into n from public.pain_coach_targets(r1); if n <> 0 then bad := bad || ' [corregir sin empeorar volvió a avisar]'; end if;
  perform public.report_pain(i1, 'rodilla', 3, null); select count(*) filter (where endpoint = 'https://test.push/pn-jeff') into n from public.pain_coach_targets(r1); if n <> 1 then bad := bad || ' [empeoró y no avisó]'; end if;
  r2 := public.report_pain(i3, 'rodilla', 2, null);
  if not pg_temp.fails(format('select public.resolve_pain(%L, %L, null)', r1, e2)) then bad := bad || ' [el cliente cambió su plan]'; end if;
  perform pg_temp.as_user(b); select count(*) into n from pain_reports; if n <> 0 then bad := bad || ' [B lo ve]'; end if;
  if not pg_temp.fails(format('select public.cancel_pain(%L)', r1)) then bad := bad || ' [B retiró el de A]'; end if;
  perform pg_temp.as_user(o); select count(*) into n from pain_reports; if n <> 0 then bad := bad || ' [otro coach lo ve]'; end if;
  if not pg_temp.fails(format('select public.resolve_pain(%L, null, %L)', r1, 'x')) then bad := bad || ' [otro coach lo resolvió]'; end if;
  perform pg_temp.as_user(jeff);
  if not pg_temp.fails(format('select public.resolve_pain(%L, %L, null)', r1, e1)) then bad := bad || ' [cambió por el mismo]'; end if;
  -- cambia en los DOS días, conserva todo menos el peso, y el historial queda con su nombre
  n := public.resolve_pain(r1, e2, 'Prueba con esta'); if n <> 2 then bad := bad || ' [cambió ' || n || ' en vez de 2]'; end if;
  perform pg_temp.reset();
  select * into x from plan_items where plan_day_id = d1 and position = 0;
  if x.exercise_id <> e2 or x.sets <> 4 or x.reps <> '8-10' or x.rest_seconds <> 90 or x.target_weight is not null or not x.superset_next then bad := bad || ' [el ítem nuevo no quedó igual]'; end if;
  if (select count(*) from plan_items where plan_day_id in (d1, d2)) <> 3 then bad := bad || ' [sobran o faltan ejercicios]'; end if;
  if (select exercise_name || coalesce(plan_item_id::text, '-') from set_logs where workout_log_id = lid) <> 'PN Sentadilla-' then bad := bad || ' [historial]'; end if;
  if (select status || changed_to || changed_count from pain_reports where id = r1) <> 'resolvedPN Prensa2' or (select status from pain_reports where id = r2) <> 'resolved' then bad := bad || ' [reportes sin cerrar]'; end if;
  perform pg_temp.as_user(jeff);
  if not pg_temp.fails(format('select public.resolve_pain(%L, null, null)', r1)) then bad := bad || ' [se resolvió dos veces]'; end if;
  select max(changed_to) into t from public.pain_client_targets(r1) where endpoint = 'https://test.push/pn-a'; if t is distinct from 'PN Prensa' then bad := bad || ' [el cliente no se enteró]'; end if;
  select count(*) into n from public.pain_client_targets(r1); if n <> 0 then bad := bad || ' [avisó dos veces al cliente]'; end if;
  perform pg_temp.as_user(a); perform public.see_pain(r1); if (select client_seen_at from pain_reports where id = r1) is null then bad := bad || ' [no quedó visto]'; end if;
  -- de repeticiones a tiempo: usa lo sugerido del nuevo
  r1 := public.report_pain(i2, 'cadera', 2, null); perform pg_temp.as_user(jeff); perform public.resolve_pain(r1, et, null); perform pg_temp.reset();
  if (select reps || work_seconds from plan_items where plan_day_id = d1 and position = 1) <> '1:30 min90' then bad := bad || ' [paso a tiempo: ' || (select reps || '/' || coalesce(work_seconds::text, '-') from plan_items where plan_day_id = d1 and position = 1) || ']'; end if;
  -- 0076: solo un mensaje, y solo atendido (no cambian el plan)
  perform pg_temp.as_user(a); r1 := public.report_pain((select id from plan_items where plan_day_id = d2), 'hombro', 1, null); perform pg_temp.as_user(jeff);
  if public.resolve_pain(r1, null, 'Baja el peso') <> 0 or (select status || coach_note || coalesce(changed_to, '-') from pain_reports where id = r1) is distinct from 'resolvedBaja el peso-' then null; end if;
  if (select status || coach_note || coalesce(changed_to, '-') from pain_reports where id = r1) is distinct from 'resolvedBaja el peso-' then bad := bad || ' [solo mensaje]'; end if;
  select count(*) into n from public.pain_client_targets(r1) where endpoint = 'https://test.push/pn-a'; if n <> 1 then bad := bad || ' [el mensaje no avisó]'; end if;
  perform pg_temp.as_user(a); r1 := public.report_pain((select id from plan_items where plan_day_id = d2), 'hombro', 1, null); perform pg_temp.as_user(jeff); perform public.resolve_pain(r1, null, null);
  if (select status from pain_reports where id = r1) <> 'resolved' then bad := bad || ' [solo atendido]'; end if;
  select count(*) into n from public.pain_client_targets(r1); if n <> 0 then bad := bad || ' [atendido sin mensaje avisó]'; end if;
  -- retirar el propio
  perform pg_temp.as_user(a); r1 := public.report_pain((select id from plan_items where plan_day_id = d2), 'tobillo', 1, null); perform public.cancel_pain(r1); if (select status from pain_reports where id = r1) <> 'cancelled' then bad := bad || ' [no se pudo retirar]'; end if;
  perform pg_temp.reset(); delete from pain_reports; delete from training_plans where id = pl; delete from workout_logs where id = lid; delete from exercises where name like 'PN %'; delete from push_subscriptions where endpoint like 'https://test.push/pn-%';
  raise notice 'RESULTADO ATAQUES ME DUELE: %', coalesce(nullif(bad, ''), 'ninguno');
end $$;
