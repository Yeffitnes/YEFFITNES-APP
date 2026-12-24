-- Pruebas de 0068 (ejercicios por tiempo): work_seconds se guarda en la rutina, se copia al asignar y al copiar semana, llega en
-- portal_boot; log_set guarda los segundos (y sigue aceptando la llamada de antes, sin p_seconds). Ejecutar al FINAL.
\set ON_ERROR_STOP on
create function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub', u::text, false); execute 'set role authenticated'; end $$;
create function pg_temp.reset() returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub','',false); end $$;
do $$
declare a uuid:='00000000-0000-0000-0000-00000000000a'; jeff uuid:='00000000-0000-0000-0000-0000000000f0'; o uuid:='00000000-0000-0000-0000-0000000000f1';
  ws uuid; ca uuid; e1 uuid; e2 uuid; rt uuid; pl uuid; pd uuid; it uuid; it2 uuid; v text; boot jsonb; n int; bad text:='';
begin
  perform pg_temp.reset();
  select id into ws from public.workspaces where slug='yeffitnes'; select id into ca from public.clients where profile_id=a;
  insert into public.exercises (workspace_id, name) values (ws, 'Plancha 0068') returning id into e1;
  insert into public.exercises (workspace_id, name) values (ws, 'Sentadilla 0068') returning id into e2;
  perform pg_temp.as_user(jeff);
  rt := public.save_routine(null, 'Core 0068', 'Fuerza', 20, jsonb_build_array(
    jsonb_build_object('exercise_id', e1, 'sets', 3, 'reps', '45 s', 'rest_seconds', 30, 'work_seconds', 45),
    jsonb_build_object('exercise_id', e2, 'sets', 3, 'reps', '12', 'rest_seconds', 60)));
  select string_agg(coalesce(work_seconds::text,'-'), ',' order by position) into v from public.template_items where template_id = rt;
  if v is distinct from '45,-' then bad:=bad||' [rutina guardó '||coalesce(v,'nada')||']'; end if;
  -- 0070: hasta 4 horas (cardio largo); más que eso se rechaza
  perform public.save_routine(null, 'Cardio largo 0070', 'Cardio', 90, jsonb_build_array(jsonb_build_object('exercise_id', e1, 'sets', 1, 'reps', '2 h', 'work_seconds', 7200)));
  begin
    perform public.save_routine(null, 'Cardio eterno 0070', 'Cardio', 90, jsonb_build_array(jsonb_build_object('exercise_id', e1, 'sets', 1, 'reps', '5 h', 'work_seconds', 18000)));
    bad:=bad||' [aceptó 5 horas]';
  exception when check_violation then null; end;
  -- Tiempo fuera de rango: la base lo rechaza
  begin
    perform public.save_routine(rt, 'Core 0068', 'Fuerza', 20, jsonb_build_array(jsonb_build_object('exercise_id', e1, 'sets', 3, 'reps', '2 s', 'work_seconds', 2)));
    bad:=bad||' [aceptó 2 segundos]';
  exception when check_violation then null; end;
  perform pg_temp.reset();
  update public.training_plans set status = 'finished' where client_id = ca and status = 'active';
  insert into public.training_plans (workspace_id, client_id, name) values (ws, ca, 'Plan tiempo 0068') returning id into pl;
  perform pg_temp.as_user(jeff);
  pd := public.assign_day(pl, extract(isodow from current_date)::int, rt, 1);
  perform public.copy_plan_week(pl, 1, 2);
  perform pg_temp.reset();
  select string_agg(coalesce(work_seconds::text,'-'), ',' order by position) into v from public.plan_items where plan_day_id = pd;
  if v is distinct from '45,-' then bad:=bad||' [assign_day copió '||coalesce(v,'nada')||']'; end if;
  select string_agg(coalesce(pi.work_seconds::text,'-'), ',' order by pi.position) into v from public.plan_items pi join public.plan_days d on d.id = pi.plan_day_id where d.plan_id = pl and d.week = 2;
  if v is distinct from '45,-' then bad:=bad||' [copy_plan_week copió '||coalesce(v,'nada')||']'; end if;
  select id into it from public.plan_items where plan_day_id = pd and position = 0;
  select id into it2 from public.plan_items where plan_day_id = pd and position = 1;
  delete from public.workout_logs where client_id = ca and log_date = current_date + 1;   -- otras pruebas dejan ese día cerrado
  -- La clienta guarda una serie por tiempo (40 de 45 s) y una normal con la llamada de antes
  perform pg_temp.as_user(a);
  perform public.log_set(current_date + 1, it, 1, null, null, 'work', 40);
  perform public.log_set(current_date + 1, it2, 1, 12, 20);
  perform public.log_set(current_date + 1, it, 1, null, null, 'work', 44);   -- corregir la misma serie
  perform pg_temp.reset();
  select string_agg(coalesce(seconds::text,'-')||'/'||coalesce(reps::text,'-'), ',' order by plan_item_id = it desc) into v from public.set_logs where plan_item_id in (it, it2);
  if v is distinct from '44/-,-/12' then bad:=bad||' [series guardadas '||coalesce(v,'nada')||']'; end if;
  -- Llega en el arranque del portal
  perform pg_temp.as_user(a);
  boot := public.portal_boot();
  perform pg_temp.reset();
  select count(*) into n from jsonb_array_elements(boot->'plans') p, jsonb_array_elements(p->'plan_days') d, jsonb_array_elements(d->'plan_items') i where (p->>'id')::uuid = pl and (i->>'work_seconds')::int = 45;
  if n < 1 then bad:=bad||' [portal_boot sin work_seconds]'; end if;
  select count(*) into n from jsonb_array_elements(boot->'logs') l, jsonb_array_elements(l->'set_logs') s where (s->>'seconds')::int = 44;
  if n <> 1 then bad:=bad||' [portal_boot sin los segundos de la serie]'; end if;
  -- Otro coach no puede volver el ejercicio de la clienta a repeticiones
  perform pg_temp.as_user(o);
  update public.plan_items set work_seconds = null where id = it;
  perform pg_temp.reset();
  if (select work_seconds from public.plan_items where id = it) is null then bad:=bad||' [otro coach cambió el tiempo]'; end if;
  raise notice 'RESULTADO ATAQUES POR TIEMPO: %', coalesce(nullif(bad,''),'ninguno');
end $$;
