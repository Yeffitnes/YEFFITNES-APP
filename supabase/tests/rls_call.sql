-- 0073: el enlace de la llamada. Solo el coach lo guarda; el cliente solo lo recibe con una sesión cercana.
\set ON_ERROR_STOP on
create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u::text, true); perform set_config('role', 'authenticated', true); end $$;
create or replace function pg_temp.reset() returns void language plpgsql as $$ begin perform set_config('role', 'none', true); perform set_config('request.jwt.claim.sub', '', true); end $$;
create or replace function pg_temp.fails(q text) returns boolean language plpgsql as $$ begin execute q; return false; exception when others then return true; end $$;
do $$ declare
  jeff uuid := '00000000-0000-0000-0000-0000000000f0'; o uuid := '00000000-0000-0000-0000-0000000000f1'; a uuid := '00000000-0000-0000-0000-00000000000a'; b uuid := '00000000-0000-0000-0000-00000000000b';
  ws uuid; ca uuid; s1 uuid; b1 uuid; n int; bad text := ''; x text; u text := 'https://meet.google.com/abc-defg-hij';
begin
  perform pg_temp.reset(); select workspace_id, id into ws, ca from clients where profile_id = a; update clients set status = 'active' where profile_id in (a, b);
  update bookings set status = 'cancelled' where status = 'confirmed'; delete from coach_settings;
  perform pg_temp.as_user(a);
  if not pg_temp.fails(format('select public.set_call_url(%L)', 'https://malo.com/x')) then bad := bad || ' [el cliente guardó el enlace]'; end if;
  perform pg_temp.as_user(jeff);
  foreach x in array array['http://meet.google.com/x', 'javascript:alert(1)', 'https://sinpunto', 'https://a.com/con espacio', 'https://a.com/"onclick', 'https://a.com/' || repeat('x', 600)] loop
    if not pg_temp.fails(format('select public.set_call_url(%L)', x)) then bad := bad || ' [aceptó ' || left(x, 30) || ']'; end if; end loop;
  if not pg_temp.fails(format('insert into public.coach_settings (workspace_id, call_url) values (%L, %L)', ws, u)) then bad := bad || ' [escritura directa]'; end if;
  perform public.set_call_url('  ' || u || ' ');
  if (select call_url from coach_settings) is distinct from u then bad := bad || ' [no quedó guardado]'; end if;
  if public.my_call_url() is not null then bad := bad || ' [my_call_url responde al coach]'; end if;
  perform pg_temp.as_user(o); select count(*) into n from coach_settings; if n <> 0 then bad := bad || ' [otro coach lo ve]'; end if;
  perform pg_temp.as_user(a); select count(*) into n from coach_settings; if n <> 0 then bad := bad || ' [el cliente lee la tabla]'; end if;
  if public.my_call_url() is not null then bad := bad || ' [sin sesión recibe el enlace]'; end if;
  perform pg_temp.reset();
  insert into availability_slots (workspace_id, starts_at, kind) values (ws, now() + interval '5 days 13 seconds', 'followup') returning id into s1;
  insert into bookings (workspace_id, slot_id, client_id, booked_by) values (ws, s1, ca, 'coach') returning id into b1;
  perform pg_temp.as_user(a); if public.my_call_url() is not null then bad := bad || ' [sesión lejana]'; end if;
  perform pg_temp.reset(); update availability_slots set starts_at = now() + interval '10 minutes 7 seconds' where id = s1;
  perform pg_temp.as_user(a); if public.my_call_url() is distinct from u then bad := bad || ' [no lo recibe cuando toca]'; end if;
  perform pg_temp.as_user(b); if public.my_call_url() is not null then bad := bad || ' [B sin sesión lo recibe]'; end if;
  perform pg_temp.reset(); update availability_slots set starts_at = now() - interval '3 hours 7 seconds' where id = s1;
  perform pg_temp.as_user(a); if public.my_call_url() is not null then bad := bad || ' [lo recibe cuando ya terminó]'; end if;
  perform pg_temp.reset(); update availability_slots set starts_at = now() + interval '10 minutes 7 seconds' where id = s1; update clients set status = 'paused' where id = ca;
  perform pg_temp.as_user(a); if public.my_call_url() is not null then bad := bad || ' [pausado lo recibe]'; end if;
  perform pg_temp.reset(); update clients set status = 'active' where id = ca; delete from bookings where id = b1; delete from availability_slots where id = s1;
  perform pg_temp.as_user(jeff); perform public.set_call_url(''); if (select call_url from coach_settings) is not null then bad := bad || ' [no se pudo quitar]'; end if;
  perform pg_temp.reset(); delete from coach_settings;
  raise notice 'RESULTADO ATAQUES ENLACE LLAMADA: %', coalesce(nullif(bad, ''), 'ninguno');
end $$;
