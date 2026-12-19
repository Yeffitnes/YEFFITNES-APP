-- Pruebas de 0066: cambiar el plan de un cliente pasa por set_client_plan, que confirma o falla. Ejecutar al FINAL.
\set ON_ERROR_STOP on
create function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub', u::text, false); execute 'set role authenticated'; end $$;
create function pg_temp.reset() returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub','',false); end $$;
do $$
declare a uuid:='00000000-0000-0000-0000-00000000000a'; jeff uuid:='00000000-0000-0000-0000-0000000000f0'; o uuid:='00000000-0000-0000-0000-0000000000f1';
  ca uuid; pl uuid; other_pl uuid; st text; r record; bad text:='';
begin
  perform pg_temp.reset();
  select id, plan_id into ca, pl from public.clients where profile_id=a;
  if pl is null then select id into pl from public.plans where workspace_id = (select workspace_id from public.clients where id = ca) limit 1; update public.clients set plan_id = pl, status = 'active' where id = ca; end if;
  select id into other_pl from public.plans where workspace_id <> (select workspace_id from public.clients where id = ca) limit 1;
  -- El cliente y otro coach no pueden
  perform pg_temp.as_user(a);
  begin perform public.set_client_plan(ca, null); bad:=bad||' [el cliente se quitó el plan]'; exception when others then null; end;
  perform pg_temp.as_user(o);
  begin perform public.set_client_plan(ca, null); bad:=bad||' [otro coach le quitó el plan]'; exception when others then null; end;
  perform pg_temp.reset();
  if (select status from public.clients where id = ca) <> 'active' then bad:=bad||' [cambió sin permiso]'; end if;
  -- Yeff cancela: queda pendiente, sin plan y sin fecha de plan
  perform pg_temp.as_user(jeff);
  st := public.set_client_plan(ca, null); if st <> 'pending' then bad:=bad||' [devolvió '||st||']'; end if;
  perform pg_temp.reset();
  select status, plan_id, plan_since into r from public.clients where id = ca;
  if r.status <> 'pending' or r.plan_id is not null or r.plan_since is not null then bad:=bad||' [no quedó cancelado: '||r.status||']'; end if;
  -- Plan de otro espacio: no
  perform pg_temp.as_user(jeff);
  if other_pl is not null then begin perform public.set_client_plan(ca, other_pl); bad:=bad||' [aceptó un plan de otro espacio]'; exception when others then null; end; end if;
  -- Yeff lo vuelve a activar
  st := public.set_client_plan(ca, pl); if st <> 'active' then bad:=bad||' [no reactivó]'; end if;
  -- Cliente que no existe: falla (antes "se guardaba" en silencio)
  begin perform public.set_client_plan(gen_random_uuid(), null); bad:=bad||' [no falló con un cliente que no existe]'; exception when others then null; end;
  perform pg_temp.reset();
  if (select plan_since from public.clients where id = ca) is distinct from (now() at time zone 'America/Bogota')::date then bad:=bad||' [no reinició la fecha del plan]'; end if;
  raise notice 'RESULTADO ATAQUES CAMBIAR PLAN DEL CLIENTE: %', coalesce(nullif(bad,''),'ninguno');
end $$;
