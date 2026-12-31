-- 0075: pagos. Solo el coach del espacio; fechas del plan exactas; dos toques no duplican; deshacer devuelve lo que toca.
\set ON_ERROR_STOP on
create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u::text, true); perform set_config('role', 'authenticated', true); end $$;
create or replace function pg_temp.reset() returns void language plpgsql as $$ begin perform set_config('role', 'none', true); perform set_config('request.jwt.claim.sub', '', true); end $$;
create or replace function pg_temp.fails(q text) returns boolean language plpgsql as $$ begin execute q; return false; exception when others then return true; end $$;
do $$ declare
  jeff uuid := '00000000-0000-0000-0000-0000000000f0'; o uuid := '00000000-0000-0000-0000-0000000000f1'; a uuid := '00000000-0000-0000-0000-00000000000a';
  ws uuid; ca uuid; n int; bad text := ''; today date := (now() at time zone 'America/Bogota')::date; p1 uuid := gen_random_uuid(); p2 uuid := gen_random_uuid(); p3 uuid := gen_random_uuid(); s date; j jsonb;
begin
  perform pg_temp.reset(); select workspace_id, id into ws, ca from clients where profile_id = a; update clients set status = 'active', plan_id = (select id from plans where workspace_id = ws limit 1) where id = ca;
  update clients set plan_since = today - 33 where id = ca; delete from payments; delete from client_billing;
  perform pg_temp.as_user(a);
  if not pg_temp.fails(format('select public.register_payment(%L, %L, 1000, %L, %L, 1, null)', p1, ca, 'nequi', today)) then bad := bad || ' [el cliente se registró un pago]'; end if;
  if not pg_temp.fails(format('select public.set_client_price(%L, 1)', ca)) then bad := bad || ' [el cliente cambió su precio]'; end if;
  perform pg_temp.as_user(o);
  if not pg_temp.fails(format('select public.register_payment(%L, %L, 1000, %L, %L, 1, null)', p1, ca, 'nequi', today)) then bad := bad || ' [otro coach registró]'; end if;
  perform pg_temp.as_user(jeff);
  if not pg_temp.fails(format('insert into public.payments (id, workspace_id, client_id, amount, method, paid_on) values (%L, %L, %L, 5, %L, %L)', p1, ws, ca, 'nequi', today)) then bad := bad || ' [escritura directa]'; end if;
  if not pg_temp.fails(format('select public.register_payment(%L, %L, 0, %L, %L, 1, null)', p1, ca, 'nequi', today)) or not pg_temp.fails(format('select public.register_payment(%L, %L, 1000, %L, %L, 1, null)', p1, ca, 'bitcoin', today))
    or not pg_temp.fails(format('select public.register_payment(%L, %L, 1000, %L, %L, 1, null)', p1, ca, 'nequi', today + 1)) or not pg_temp.fails(format('select public.register_payment(%L, %L, 1000, %L, %L, 13, null)', p1, ca, 'nequi', today)) then bad := bad || ' [aceptó datos malos]'; end if;
  if (select plan_since from clients where id = ca) <> today - 33 then bad := bad || ' [un pago fallido movió el plan]'; end if;
  -- vencido: cuenta desde hoy
  perform public.register_payment(p1, ca, 250000, 'nequi', today - 1, 1, '  mes de enero ');
  if (select plan_since from clients where id = ca) <> today then bad := bad || ' [vencido no cuenta desde hoy]'; end if;
  if (select price from client_billing where client_id = ca) <> 250000 then bad := bad || ' [no recordó el precio]'; end if;
  -- el mismo toque dos veces
  j := public.register_payment(p1, ca, 250000, 'nequi', today - 1, 1, null); if (select count(*) from payments) <> 1 or not (j->>'repeated')::boolean or (select plan_since from clients where id = ca) <> today then bad := bad || ' [duplicó]'; end if;
  -- adelantado, 2 meses: se suman al final
  perform public.register_payment(p2, ca, 480000, 'efectivo', today, 2, null); if (select plan_since from clients where id = ca) <> today + 60 then bad := bad || ' [adelantado perdió días]'; end if;
  -- solo anotar
  perform public.register_payment(p3, ca, 30000, 'otro', today, 0, 'camiseta'); if (select plan_since from clients where id = ca) <> today + 60 or (select price from client_billing where client_id = ca) <> 250000 then bad := bad || ' [solo anotar cambió algo]'; end if;
  -- deshacer: el de antes no toca la fecha (hay uno después); el último sí la devuelve
  if public.void_payment(p1) or (select plan_since from clients where id = ca) <> today + 60 then bad := bad || ' [deshacer viejo movió la fecha]'; end if;
  if not public.void_payment(p2) then bad := bad || ' [deshacer no dijo que movió la fecha]'; end if;
  if (select plan_since from clients where id = ca) <> today then bad := bad || ' [deshacer no devolvió la fecha]'; end if;
  if public.void_payment(p2) then bad := bad || ' [deshizo dos veces]'; end if;
  -- sin plan no renueva, pero se puede anotar
  perform pg_temp.reset(); update clients set plan_id = null where id = ca; perform pg_temp.as_user(jeff);
  if not pg_temp.fails(format('select public.register_payment(%L, %L, 1000, %L, %L, 1, null)', gen_random_uuid(), ca, 'nequi', today)) then bad := bad || ' [renovó sin plan]'; end if;
  perform public.mark_pay_reminded(ca); perform public.set_pay_info('Nequi de prueba');
  perform pg_temp.as_user(a); select (select count(*) from payments) + (select count(*) from client_billing) + (select count(*) from coach_settings) into n; if n <> 0 then bad := bad || ' [el cliente ve pagos o ajustes]'; end if;
  perform pg_temp.as_user(o); select (select count(*) from payments) + (select count(*) from client_billing) + (select count(*) from coach_settings) into n; if n <> 0 then bad := bad || ' [otro coach los ve]'; end if;
  if not pg_temp.fails(format('select public.void_payment(%L)', p3)) then bad := bad || ' [otro coach deshizo]'; end if;
  perform pg_temp.reset(); delete from payments; delete from client_billing; delete from coach_settings; update clients set plan_id = (select id from plans where workspace_id = ws limit 1) where id = ca;
  raise notice 'RESULTADO ATAQUES PAGOS: %', coalesce(nullif(bad, ''), 'ninguno');
end $$;
