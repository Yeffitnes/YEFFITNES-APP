-- 0072: confirmar la sesión. A responde la suya; B no puede tocar la de A; nada después de empezar; Yeff se entera del "no puedo".
\set ON_ERROR_STOP on
create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u::text, true); perform set_config('role', 'authenticated', true); end $$;
create or replace function pg_temp.reset() returns void language plpgsql as $$ begin perform set_config('role', 'none', true); perform set_config('request.jwt.claim.sub', '', true); end $$;
create or replace function pg_temp.fails(q text) returns boolean language plpgsql as $$ begin execute q; return false; exception when others then return true; end $$;
do $$ declare
  jeff uuid := '00000000-0000-0000-0000-0000000000f0'; a uuid := '00000000-0000-0000-0000-00000000000a'; b uuid := '00000000-0000-0000-0000-00000000000b';
  ws uuid; ca uuid; sec text; s1 uuid; s2 uuid; b1 uuid; b2 uuid; n int; t text; bad text := ''; d date := (now() at time zone 'America/Bogota')::date + 1;
begin
  perform pg_temp.reset();
  select workspace_id, id into ws, ca from clients where profile_id = a; select value into sec from app_secrets where name = 'cron';
  if jeff is null or not exists (select 1 from profiles where id = jeff and role = 'coach') then select id into jeff from profiles where role = 'coach' and workspace_id = ws limit 1; end if;
  update clients set status = 'active' where id = ca;
  update bookings set status = 'cancelled' where status = 'confirmed';
  insert into availability_slots (workspace_id, starts_at, kind) values (ws, (d + time '23:41') at time zone 'America/Bogota', 'followup') returning id into s1;
  insert into availability_slots (workspace_id, starts_at, kind) values (ws, now() - interval '5 minutes', 'followup') returning id into s2;
  insert into bookings (workspace_id, slot_id, client_id, booked_by) values (ws, s1, ca, 'coach') returning id into b1;
  insert into bookings (workspace_id, slot_id, client_id, booked_by) values (ws, s2, ca, 'coach') returning id into b2;
  delete from push_subscriptions where endpoint like 'https://test.push/cf-%'; delete from reminder_log where kind like 'sess-%';
  insert into push_subscriptions (endpoint, profile_id, workspace_id, p256dh, auth) values ('https://test.push/cf-jeff', jeff, ws, 'k', 'x'), ('https://test.push/cf-a', a, ws, 'k', 'x');
  -- B no puede responder la de A; ni nadie escribir directo; ni Yeff responder por el cliente
  perform pg_temp.as_user(b);
  if not pg_temp.fails(format('select public.answer_booking(%L, %L)', b1, 'no')) then bad := bad || ' [B respondió la sesión de A]'; end if;
  perform pg_temp.as_user(jeff);
  if not pg_temp.fails(format('select public.answer_booking(%L, %L)', b1, 'yes')) then bad := bad || ' [el coach respondió por el cliente]'; end if;
  perform pg_temp.as_user(a);
  begin update bookings set client_reply = 'yes' where id = b1; exception when others then null; end;
  if (select client_reply from bookings where id = b1) is not null then bad := bad || ' [escritura directa]'; end if;
  if not pg_temp.fails(format('select public.answer_booking(%L, %L)', b1, 'talvez')) then bad := bad || ' [respuesta inventada]'; end if;
  if not pg_temp.fails(format('select public.answer_booking(%L, %L)', b2, 'yes')) then bad := bad || ' [respondió una que ya empezó]'; end if;
  -- "sí": se guarda y NO se notifica
  perform public.answer_booking(b1, 'yes', 'esto no se guarda');
  if (select client_reply || coalesce(client_reply_note, '') from bookings where id = b1) <> 'yes' then bad := bad || ' [el sí no quedó bien]'; end if;
  select count(*) into n from public.booking_answer_targets(b1); if n <> 0 then bad := bad || ' [notificó un sí]'; end if;
  -- "no puedo": con motivo recortado, una notificación, solo a Yeff
  perform public.answer_booking(b1, 'no', '  me   enfermé ' || repeat('x', 400));
  if (select length(client_reply_note) from bookings where id = b1) <> 160 or (select client_reply_note from bookings where id = b1) not like 'me enfermé x%' then bad := bad || ' [motivo mal guardado]'; end if;
  perform pg_temp.as_user(b); select count(*) into n from public.booking_answer_targets(b1); if n <> 0 then bad := bad || ' [B pidió los teléfonos de Yeff]'; end if;
  perform pg_temp.as_user(a);
  select count(*) filter (where endpoint = 'https://test.push/cf-jeff'), max(reply) into n, t from public.booking_answer_targets(b1);
  if n <> 1 or t <> 'no' then bad := bad || ' [Yeff no se enteró]'; end if;
  select count(*) into n from public.booking_answer_targets(b1); if n <> 0 then bad := bad || ' [notificó dos veces]'; end if;
  -- cambia a "sí": espera 1 minuto y luego sí avisa
  perform public.answer_booking(b1, 'yes'); select count(*) into n from public.booking_answer_targets(b1); if n <> 0 then bad := bad || ' [sin espera entre avisos]'; end if;
  perform pg_temp.reset(); update bookings set client_reply_pushed_at = now() - interval '2 minutes' where id = b1; perform pg_temp.as_user(a);
  select max(reply) into t from public.booking_answer_targets(b1); if t is distinct from 'yes' then bad := bad || ' [no avisó que al final sí]'; end if;
  -- recordatorios: sin responder pide confirmar; "sí" no; "no" no recibe nada; a Yeff le dice quién
  perform pg_temp.reset(); update bookings set client_reply = null where id = b1;
  select body into t from public.due_session_notices_cron(sec, 'midday') q where endpoint = 'https://test.push/cf-a'; if t is null or t not like '%confirma que vas%' then bad := bad || ' [no pidió confirmar: ' || coalesce(t, '-') || ']'; end if;
  delete from reminder_log where kind like 'sess-%'; update bookings set client_reply = 'yes' where id = b1;
  select body into t from public.due_session_notices_cron(sec, 'midday') q where endpoint = 'https://test.push/cf-jeff'; if t is null or t not like '1 de 1 confirmaron.%(confirmó).' then bad := bad || ' [resumen de Yeff: ' || coalesce(t, '-') || ']'; end if;
  delete from reminder_log where kind like 'sess-%'; update bookings set client_reply = 'no' where id = b1;
  select count(*) into n from public.due_session_notices_cron(sec, 'midday') q where endpoint = 'https://test.push/cf-a'; if n <> 0 then bad := bad || ' [recordó a quien no puede]'; end if;
  select count(*) into n from public.due_reminders(sec, 'session', (select starts_at from availability_slots where id = s1) - interval '30 minutes') q where endpoint = 'https://test.push/cf-a'; if n <> 0 then bad := bad || ' [aviso de 1 hora a quien no puede]'; end if;
  update bookings set status = 'cancelled' where id in (b1, b2);
  delete from push_subscriptions where endpoint like 'https://test.push/cf-%'; delete from reminder_log where kind like 'sess-%';
  raise notice 'RESULTADO ATAQUES CONFIRMAR SESION: %', coalesce(nullif(bad, ''), 'ninguno');
end $$;
