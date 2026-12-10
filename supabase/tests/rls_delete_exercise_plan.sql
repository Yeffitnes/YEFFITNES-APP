-- Pruebas de 0065 (eliminar ejercicio) y de borrar el plan de un cliente desde la ficha. Ejecutar al FINAL.
\set ON_ERROR_STOP on
create function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub', u::text, false); execute 'set role authenticated'; end $$;
create function pg_temp.reset() returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub','',false); end $$;
do $$
declare a uuid:='00000000-0000-0000-0000-00000000000a'; jeff uuid:='00000000-0000-0000-0000-0000000000f0'; o uuid:='00000000-0000-0000-0000-0000000000f1';
  ws uuid; ca uuid; ex uuid; ex2 uuid; rt uuid; pl uuid; pd uuid; pi uuid; lg uuid; n int; r record; bad text:='';
begin
  perform pg_temp.reset();
  select id into ws from public.workspaces where slug='yeffitnes'; select id into ca from public.clients where profile_id=a;
  insert into public.exercises (workspace_id, name) values (ws, 'Prueba borrar 0065') returning id into ex;
  insert into public.exercises (workspace_id, name) values (ws, 'Prueba queda 0065') returning id into ex2;
  insert into public.routine_templates (workspace_id, name) values (ws, 'Rutina prueba 0065') returning id into rt;
  insert into public.template_items (workspace_id, template_id, exercise_id, position, sets, reps) values (ws, rt, ex, 1, 3, '15-20'), (ws, rt, ex2, 2, 3, '15-20');
  update public.training_plans set status = 'finished' where client_id = ca and status = 'active';
  insert into public.training_plans (workspace_id, client_id, name) values (ws, ca, 'Plan prueba 0065') returning id into pl;
  insert into public.plan_days (workspace_id, client_id, plan_id, weekday, name) values (ws, ca, pl, 1, 'Día prueba') returning id into pd;
  insert into public.plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps) values (ws, ca, pd, ex, 1, 3, '15-20') returning id into pi;
  insert into public.plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps) values (ws, ca, pd, ex2, 2, 3, '15-20');
  insert into public.workout_logs (workspace_id, client_id, log_date, plan_day_id, completed_at) values (ws, ca, current_date - 333, pd, now()) returning id into lg;
  insert into public.set_logs (workspace_id, client_id, workout_log_id, plan_item_id, exercise_name, set_number, reps, weight) values (ws, ca, lg, pi, 'Prueba borrar 0065', 1, 15, 20);

  -- Eliminar ejercicio: ni el cliente ni otro coach
  perform pg_temp.as_user(a);
  begin perform public.delete_exercise(ex); bad:=bad||' [el cliente borró un ejercicio]'; exception when others then null; end;
  select count(*) into n from public.exercise_usage(ex); if n <> 0 then bad:=bad||' [el cliente ve el uso]'; end if;
  perform pg_temp.as_user(o);
  begin perform public.delete_exercise(ex); bad:=bad||' [otro coach borró un ejercicio]'; exception when others then null; end;
  select count(*) into n from public.exercise_usage(ex); if n <> 0 then bad:=bad||' [otro coach ve el uso]'; end if;
  -- Yeff: ve el uso (1 rutina, 1 plan, 1 cliente) y lo borra; el resto queda y el historial no se pierde
  perform pg_temp.as_user(jeff);
  select * into r from public.exercise_usage(ex); if r.routines <> 1 or r.plans <> 1 or r.clients <> 1 then bad:=bad||' [uso '||r.routines||'/'||r.plans||'/'||r.clients||']'; end if;
  perform public.delete_exercise(ex);
  perform pg_temp.reset();
  if exists (select 1 from public.exercises where id = ex) then bad:=bad||' [no se borró]'; end if;
  if exists (select 1 from public.template_items where exercise_id = ex) or exists (select 1 from public.plan_items where exercise_id = ex) then bad:=bad||' [quedó en rutinas o planes]'; end if;
  if not exists (select 1 from public.template_items where exercise_id = ex2) or not exists (select 1 from public.plan_items where exercise_id = ex2) then bad:=bad||' [se llevó otro ejercicio]'; end if;
  if not exists (select 1 from public.set_logs where workout_log_id = lg and exercise_name = 'Prueba borrar 0065') then bad:=bad||' [se perdió el historial de series]'; end if;

  -- Borrar plan: el cliente no puede; Yeff sí; sus días se van y el historial queda
  perform pg_temp.as_user(a);
  delete from public.training_plans where id = pl;
  perform pg_temp.as_user(o);
  delete from public.training_plans where id = pl;
  perform pg_temp.reset();
  if not exists (select 1 from public.training_plans where id = pl) then bad:=bad||' [el cliente u otro coach borró el plan]'; end if;
  perform pg_temp.as_user(jeff);
  delete from public.training_plans where id = pl;
  perform pg_temp.reset();
  if exists (select 1 from public.training_plans where id = pl) or exists (select 1 from public.plan_days where plan_id = pl) then bad:=bad||' [Yeff no pudo borrar el plan]'; end if;
  if not exists (select 1 from public.workout_logs where id = lg) or not exists (select 1 from public.set_logs where workout_log_id = lg) then bad:=bad||' [se perdió el historial al borrar el plan]'; end if;
  delete from public.workout_logs where id = lg; delete from public.routine_templates where id = rt; delete from public.exercises where id = ex2 and not exists (select 1 from public.template_items where exercise_id = ex2);
  raise notice 'RESULTADO ATAQUES BORRAR EJERCICIO Y PLAN: %', coalesce(nullif(bad,''),'ninguno');
end $$;
