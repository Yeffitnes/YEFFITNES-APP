-- Pruebas de 0067 (biseries): la marca se guarda en la rutina, se copia al plan al asignar y al copiar semana, llega en el
-- arranque del portal, y ni el cliente ni otro coach pueden cambiarla. Ejecutar al FINAL.
\set ON_ERROR_STOP on
create function pg_temp.as_user(u uuid) returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub', u::text, false); execute 'set role authenticated'; end $$;
create function pg_temp.reset() returns void language plpgsql as $$ begin execute 'reset role'; perform set_config('request.jwt.claim.sub','',false); end $$;
do $$
declare a uuid:='00000000-0000-0000-0000-00000000000a'; jeff uuid:='00000000-0000-0000-0000-0000000000f0'; o uuid:='00000000-0000-0000-0000-0000000000f1';
  ws uuid; ca uuid; e1 uuid; e2 uuid; e3 uuid; rt uuid; pl uuid; pd uuid; flags text; boot jsonb; n int; bad text:='';
begin
  perform pg_temp.reset();
  select id into ws from public.workspaces where slug='yeffitnes'; select id into ca from public.clients where profile_id=a;
  insert into public.exercises (workspace_id, name) values (ws, 'Press plano 0067') returning id into e1;
  insert into public.exercises (workspace_id, name) values (ws, 'Tríceps polea 0067') returning id into e2;
  insert into public.exercises (workspace_id, name) values (ws, 'Abdomen 0067') returning id into e3;
  -- Yeff guarda la rutina con press + tríceps unidos; el último viene marcado por error y debe quedar en false
  perform pg_temp.as_user(jeff);
  rt := public.save_routine(null, 'Rutina biserie 0067', 'Fuerza', 40, jsonb_build_array(
    jsonb_build_object('exercise_id', e1, 'sets', 3, 'reps', '10', 'rest_seconds', 0, 'superset_next', true),
    jsonb_build_object('exercise_id', e2, 'sets', 3, 'reps', '12', 'rest_seconds', 90),
    jsonb_build_object('exercise_id', e3, 'sets', 3, 'reps', '20', 'rest_seconds', 60, 'superset_next', true)));
  select string_agg(superset_next::text, ',' order by position) into flags from public.template_items where template_id = rt;
  if flags is distinct from 'true,false,false' then bad:=bad||' [rutina guardó '||coalesce(flags,'nada')||']'; end if;
  -- Sin la marca (como manda una app vieja) queda todo en false
  perform public.save_routine(rt, 'Rutina biserie 0067', 'Fuerza', 40, jsonb_build_array(jsonb_build_object('exercise_id', e1, 'sets', 3, 'reps', '10', 'rest_seconds', 0), jsonb_build_object('exercise_id', e2, 'sets', 3, 'reps', '12', 'rest_seconds', 90)));
  select string_agg(superset_next::text, ',' order by position) into flags from public.template_items where template_id = rt;
  if flags is distinct from 'false,false' then bad:=bad||' [sin marca guardó '||coalesce(flags,'nada')||']'; end if;
  perform public.save_routine(rt, 'Rutina biserie 0067', 'Fuerza', 40, jsonb_build_array(jsonb_build_object('exercise_id', e1, 'sets', 3, 'reps', '10', 'rest_seconds', 0, 'superset_next', true), jsonb_build_object('exercise_id', e2, 'sets', 3, 'reps', '12', 'rest_seconds', 90)));
  -- Asignar al plan del cliente copia la marca
  perform pg_temp.reset();
  update public.training_plans set status = 'finished' where client_id = ca and status = 'active';
  insert into public.training_plans (workspace_id, client_id, name) values (ws, ca, 'Plan biserie 0067') returning id into pl;
  perform pg_temp.as_user(jeff);
  pd := public.assign_day(pl, 1, rt, 1);
  perform pg_temp.reset();
  select string_agg(superset_next::text, ',' order by position) into flags from public.plan_items where plan_day_id = pd;
  if flags is distinct from 'true,false' then bad:=bad||' [assign_day copió '||coalesce(flags,'nada')||']'; end if;
  -- Copiar la semana también
  perform pg_temp.as_user(jeff);
  perform public.copy_plan_week(pl, 1, 2);
  perform pg_temp.reset();
  select string_agg(pi.superset_next::text, ',' order by pi.position) into flags from public.plan_items pi join public.plan_days d on d.id = pi.plan_day_id where d.plan_id = pl and d.week = 2;
  if flags is distinct from 'true,false' then bad:=bad||' [copy_plan_week copió '||coalesce(flags,'nada')||']'; end if;
  -- El cliente la ve en el arranque del portal (y con la semana, que antes faltaba)
  perform pg_temp.as_user(a);
  boot := public.portal_boot();
  select count(*) into n from jsonb_array_elements(boot->'plans') p, jsonb_array_elements(p->'plan_days') d, jsonb_array_elements(d->'plan_items') i
    where (p->>'id')::uuid = pl and (i->>'superset_next')::boolean and d ? 'week';
  if n <> 2 then bad:=bad||' [portal_boot: '||n||' biseries con semana (esperaba 2)]'; end if;
  -- El cliente no puede cambiarla en su plan
  update public.plan_items set superset_next = false where plan_day_id = pd;
  perform pg_temp.reset();
  if not exists (select 1 from public.plan_items where plan_day_id = pd and superset_next) then bad:=bad||' [el cliente cambió la biserie]'; end if;
  -- Otro coach tampoco (ni en el plan ni en la rutina)
  perform pg_temp.as_user(o);
  update public.plan_items set superset_next = false where plan_day_id = pd;
  update public.template_items set superset_next = false where template_id = rt;
  perform pg_temp.reset();
  if not exists (select 1 from public.plan_items where plan_day_id = pd and superset_next) then bad:=bad||' [otro coach cambió la biserie del plan]'; end if;
  if not exists (select 1 from public.template_items where template_id = rt and superset_next) then bad:=bad||' [otro coach cambió la biserie de la rutina]'; end if;
  -- Yeff sí la separa en el plan del cliente (botón "Separar" de la ficha)
  perform pg_temp.as_user(jeff);
  update public.plan_items set superset_next = false where plan_day_id = pd;
  perform pg_temp.reset();
  if exists (select 1 from public.plan_items where plan_day_id = pd and superset_next) then bad:=bad||' [Yeff no pudo separar]'; end if;
  -- 0071: eliminar un ejercicio que cierra una biserie (A+B, C suelto) suelta A en la rutina y en el plan; borrar el del medio de una
  -- triserie (A+M+C) deja A+C; con el ejercicio repetido al final del grupo (A+B+B, C) también se suelta
  declare x uuid[] := '{}'; nm text; id1 uuid; r1 uuid; r2 uuid; r3 uuid; d1 uuid; begin
    perform pg_temp.reset();
    foreach nm in array array['A 0071','B 0071','C 0071','M 0071'] loop insert into public.exercises (workspace_id, name) values (ws, nm) returning id into id1; x := x || id1; end loop;
    perform pg_temp.as_user(jeff);
    r1 := public.save_routine(null, 'Par 0071', 'F', 10, jsonb_build_array(jsonb_build_object('exercise_id',x[1],'sets',3,'reps','10','superset_next',true), jsonb_build_object('exercise_id',x[2],'sets',3,'reps','10'), jsonb_build_object('exercise_id',x[3],'sets',3,'reps','10')));
    r2 := public.save_routine(null, 'Tri 0071', 'F', 10, jsonb_build_array(jsonb_build_object('exercise_id',x[1],'sets',3,'reps','10','superset_next',true), jsonb_build_object('exercise_id',x[4],'sets',3,'reps','10','superset_next',true), jsonb_build_object('exercise_id',x[3],'sets',3,'reps','10')));
    r3 := public.save_routine(null, 'Rep 0071', 'F', 10, jsonb_build_array(jsonb_build_object('exercise_id',x[1],'sets',3,'reps','10','superset_next',true), jsonb_build_object('exercise_id',x[2],'sets',3,'reps','10','superset_next',true), jsonb_build_object('exercise_id',x[2],'sets',3,'reps','10'), jsonb_build_object('exercise_id',x[3],'sets',3,'reps','10')));
    d1 := public.assign_day(pl, 3, r1, 1);
    begin perform pg_temp.as_user(a); perform public.delete_exercise(x[2]); bad:=bad||' [el cliente eliminó un ejercicio]'; exception when others then null; end;
    perform pg_temp.as_user(jeff); perform public.delete_exercise(x[2]); perform public.delete_exercise(x[4]); perform pg_temp.reset();
    select string_agg(superset_next::text, ',' order by position) into flags from public.template_items where template_id = r1; if flags is distinct from 'false,false' then bad:=bad||' [0071 rutina '||coalesce(flags,'nada')||']'; end if;
    select string_agg(superset_next::text, ',' order by position) into flags from public.plan_items where plan_day_id = d1; if flags is distinct from 'false,false' then bad:=bad||' [0071 plan '||coalesce(flags,'nada')||']'; end if;
    select string_agg(superset_next::text, ',' order by position) into flags from public.template_items where template_id = r2; if flags is distinct from 'true,false' then bad:=bad||' [0071 triserie '||coalesce(flags,'nada')||']'; end if;
    select string_agg(superset_next::text, ',' order by position) into flags from public.template_items where template_id = r3; if flags is distinct from 'false,false' then bad:=bad||' [0071 repetido '||coalesce(flags,'nada')||']'; end if;
  end;
  raise notice 'RESULTADO ATAQUES BISERIES: %', coalesce(nullif(bad,''),'ninguno');
end $$;
