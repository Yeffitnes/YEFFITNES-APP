-- 0067 (18-dic, pedido de Cristian): biseries. "Press plano y al mismo tiempo tríceps: una serie de cada uno, alternando, y
-- descansas al terminar las dos." Un ejercicio marcado con superset_next va junto con el siguiente; dos o más seguidos forman una
-- biserie (tres, triserie). Se guarda en las rutinas del catálogo (template_items) y en los planes de los clientes (plan_items).
--   save_routine: guarda la marca que manda el editor (la del último ejercicio siempre queda en false).
--   assign_day y copy_plan_week: la copian al plan del cliente (al asignar una rutina y al copiar una semana).
--   portal_boot: la manda al primer dibujo de Hoy. De paso manda también week, cycle_weeks, source_template_id y exercise_id, que
--   faltaban desde la 0056: con planes de varias semanas el primer dibujo mostraba días de todas las semanas hasta recargar.
-- Compatible con main (columnas nuevas con valor por defecto; las funciones mantienen su firma).
-- Revertir: alter table template_items drop column superset_next; alter table plan_items drop column superset_next;
--           y volver a crear save_routine (0022), assign_day (0057), copy_plan_week (0056) y portal_boot (0042).

alter table public.template_items add column if not exists superset_next boolean not null default false;
alter table public.plan_items add column if not exists superset_next boolean not null default false;

create or replace function public.save_routine(p_id uuid, p_name text, p_category text, p_minutes int, p_items jsonb, p_video text default null)
returns uuid language plpgsql security invoker set search_path = public as $$
declare rid uuid; ws uuid := public.my_workspace(); n int := jsonb_array_length(coalesce(p_items, '[]'::jsonb));
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not allowed'; end if;
  if p_id is null then
    insert into routine_templates (workspace_id, name, category, est_minutes, video_ref) values (ws, p_name, p_category, p_minutes, p_video) returning id into rid;
  else
    update routine_templates set name = p_name, category = p_category, est_minutes = p_minutes, video_ref = p_video where id = p_id and workspace_id = ws returning id into rid;
    if rid is null then raise exception 'not found'; end if;
    delete from template_items where template_id = rid;
  end if;
  insert into template_items (workspace_id, template_id, exercise_id, position, sets, reps, rest_seconds, superset_next)
  select ws, rid, x.id, (t.ord - 1)::int, (t.e->>'sets')::int, t.e->>'reps', nullif(t.e->>'rest_seconds','')::int,
         coalesce((t.e->>'superset_next')::boolean, false) and t.ord < n
  from jsonb_array_elements(p_items) with ordinality as t(e, ord)
  join exercises x on x.id = (t.e->>'exercise_id')::uuid and x.workspace_id = ws;
  return rid;
end $$;

create or replace function public.assign_day(p_plan uuid, p_weekday integer, p_template uuid, p_week integer default 1) returns uuid
language plpgsql set search_path = public as $$
declare ws uuid := public.my_workspace(); cid uuid; did uuid; t record;
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not allowed'; end if;
  if p_week is null or p_week not between 1 and 16 then raise exception 'bad week'; end if;
  select client_id into cid from training_plans where id = p_plan and workspace_id = ws and status = 'active';
  if cid is null then raise exception 'plan not found'; end if;
  select name, est_minutes, category, video_ref, video_id, video_poster into t from routine_templates where id = p_template and workspace_id = ws;
  if t.name is null then raise exception 'template not found'; end if;
  delete from plan_days where plan_id = p_plan and weekday = p_weekday and week = p_week;
  insert into plan_days (workspace_id, client_id, plan_id, weekday, week, name, source_template_id, est_minutes, category, video_ref, video_id, video_poster)
    values (ws, cid, p_plan, p_weekday, p_week, t.name, p_template, t.est_minutes, t.category, t.video_ref, t.video_id, t.video_poster) returning id into did;
  insert into plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps, rest_seconds, superset_next)
    select ws, cid, did, exercise_id, position, sets, reps, rest_seconds, superset_next from template_items where template_id = p_template;
  if p_week > (select cycle_weeks from training_plans where id = p_plan) then update training_plans set cycle_weeks = p_week where id = p_plan; end if;
  return did;
end $$;

create or replace function public.copy_plan_week(p_plan uuid, p_from int, p_to int) returns void
language plpgsql set search_path = public as $$
declare ws uuid := public.my_workspace(); d record; did uuid;
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not allowed'; end if;
  if p_from = p_to or p_to not between 1 and 16 then raise exception 'bad week'; end if;
  if not exists (select 1 from training_plans where id = p_plan and workspace_id = ws and status = 'active') then raise exception 'plan not found'; end if;
  delete from plan_days where plan_id = p_plan and week = p_to;
  for d in select * from plan_days where plan_id = p_plan and week = p_from loop
    insert into plan_days (workspace_id, client_id, plan_id, weekday, week, name, source_template_id, est_minutes, category, video_ref, video_id, video_poster)
      values (d.workspace_id, d.client_id, p_plan, d.weekday, p_to, d.name, d.source_template_id, d.est_minutes, d.category, d.video_ref, d.video_id, d.video_poster) returning id into did;
    insert into plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps, rest_seconds, target_weight, superset_next)
      select workspace_id, client_id, did, exercise_id, position, sets, reps, rest_seconds, target_weight, superset_next from plan_items where plan_day_id = d.id;
  end loop;
  update training_plans set cycle_weeks = greatest(cycle_weeks, p_to) where id = p_plan;
end $$;

create or replace function public.portal_boot() returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare uid uuid := auth.uid(); prof jsonb; cli record; plans_j jsonb; logs_j jsonb; since date := (now() at time zone 'America/Bogota')::date - 90;
begin
  if uid is null then return null; end if;
  select jsonb_build_object('id', p.id, 'role', p.role, 'full_name', p.full_name, 'workspace_id', p.workspace_id) into prof from profiles p where p.id = uid;
  if prof is null then return jsonb_build_object('profile', null); end if;
  select c.id, c.status, c.onboarded_at, c.objective, c.objective_at, c.access_requested_at, c.objective_video_id, pl.name as plan_name, pl.features
    into cli from clients c left join plans pl on pl.id = c.plan_id where c.profile_id = uid;
  if cli.id is null then return jsonb_build_object('profile', prof, 'client', null); end if;
  if cli.status = 'active' then
    select coalesce(jsonb_agg(jsonb_build_object('id', tp.id, 'name', tp.name, 'status', tp.status, 'starts_on', tp.starts_on, 'ends_on', tp.ends_on,
        'level', tp.level, 'level_reason', tp.level_reason, 'review_on', tp.review_on, 'coach_note', tp.coach_note, 'cycle_weeks', tp.cycle_weeks,
        'plan_days', coalesce((select jsonb_agg(jsonb_build_object('id', pd.id, 'weekday', pd.weekday, 'week', pd.week, 'source_template_id', pd.source_template_id, 'name', pd.name, 'est_minutes', pd.est_minutes,
            'category', pd.category, 'video_ref', pd.video_ref, 'video_id', pd.video_id, 'video_poster', pd.video_poster,
            'plan_items', coalesce((select jsonb_agg(jsonb_build_object('id', pi.id, 'position', pi.position, 'sets', pi.sets, 'reps', pi.reps,
                'rest_seconds', pi.rest_seconds, 'target_weight', pi.target_weight, 'exercise_id', pi.exercise_id, 'superset_next', pi.superset_next,
                'exercises', (select jsonb_build_object('name', e.name, 'muscle_group', e.muscle_group, 'equipment', e.equipment, 'video_ref', e.video_ref,
                    'instructions', e.instructions, 'image', e.image) from exercises e where e.id = pi.exercise_id)) order by pi.position)
              from plan_items pi where pi.plan_day_id = pd.id), '[]'::jsonb)) order by pd.weekday)
          from plan_days pd where pd.plan_id = tp.id), '[]'::jsonb)) order by tp.created_at desc), '[]'::jsonb)
      into plans_j from training_plans tp where tp.client_id = cli.id;
    select coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'log_date', w.log_date, 'effort', w.effort, 'note', w.note, 'completed_at', w.completed_at,
        'plan_day_id', w.plan_day_id, 'coach_comment', w.coach_comment, 'coach_comment_audio', w.coach_comment_audio,
        'coach_comment_image', w.coach_comment_image, 'coach_comment_video', w.coach_comment_video,
        'coach_seen_at', w.coach_seen_at, 'feedback_seen_at', w.feedback_seen_at, 'edits', w.edits,
        'plan_days', (select jsonb_build_object('name', pd.name) from plan_days pd where pd.id = w.plan_day_id),
        'set_logs', coalesce((select jsonb_agg(jsonb_build_object('plan_item_id', s.plan_item_id, 'set_number', s.set_number, 'reps', s.reps, 'weight', s.weight))
          from set_logs s where s.workout_log_id = w.id), '[]'::jsonb)) order by w.log_date desc), '[]'::jsonb)
      into logs_j from workout_logs w where w.client_id = cli.id and w.log_date >= since;
  end if;
  return jsonb_build_object('profile', prof,
    'client', jsonb_build_object('id', cli.id, 'status', cli.status, 'onboarded_at', cli.onboarded_at, 'objective', cli.objective, 'objective_at', cli.objective_at,
      'access_requested_at', cli.access_requested_at, 'objective_video_id', cli.objective_video_id,
      'plans', case when cli.plan_name is null then null else jsonb_build_object('name', cli.plan_name, 'features', to_jsonb(cli.features)) end),
    'plans', plans_j, 'logs', logs_j);
end $$;
