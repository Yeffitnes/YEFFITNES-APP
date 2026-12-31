-- 0076 (31-dic): arreglo de la 0074. Responder una molestia SOLO con un mensaje, o marcarla atendida sin cambiar el ejercicio, fallaba
-- ("record ne is not assigned yet"): la función leía el nombre del ejercicio nuevo aunque no hubiera uno. Cambiar el ejercicio sí
-- funcionaba. Es la misma función con ese dato en una variable aparte.
-- Revertir: volver a correr resolve_pain de la 0074.
create or replace function public.resolve_pain(p_id uuid, p_to uuid default null, p_note text default null) returns int
language plpgsql security definer set search_path = public as $$
declare ws uuid := public.my_workspace(); r record; ne record; it record; n int := 0; new_name text;
begin
  if public.my_role() is distinct from 'coach' or ws is null then raise exception 'not_allowed'; end if;
  select * into r from pain_reports where id = p_id and workspace_id = ws for update;
  if r.id is null then raise exception 'not_found'; end if;
  if r.status <> 'open' then raise exception 'not_open'; end if;
  if p_to is not null then
    select id, name, sugg_sets, sugg_reps, sugg_seconds into ne from exercises where id = p_to and workspace_id = ws and active;
    if ne.id is null or r.exercise_id is null or p_to = r.exercise_id then raise exception 'bad_exercise'; end if;
    for it in select pi.*, pi.work_seconds as ws_old from plan_items pi join plan_days pd on pd.id = pi.plan_day_id
              join training_plans tp on tp.id = pd.plan_id and tp.status = 'active'
              where tp.client_id = r.client_id and pi.exercise_id = r.exercise_id for update of pi loop
      insert into plan_items (workspace_id, client_id, plan_day_id, exercise_id, position, sets, reps, rest_seconds, notes, superset_next, work_seconds)
        values (it.workspace_id, it.client_id, it.plan_day_id, ne.id, it.position,
          it.sets,
          -- si los dos son por repeticiones o los dos por tiempo, conserva lo que tenía; si cambia el modo, usa lo sugerido del nuevo
          case when (it.ws_old is null) = (ne.sugg_seconds is null) then it.reps
               when ne.sugg_seconds is null then coalesce(nullif(ne.sugg_reps, ''), '15-20')
               when ne.sugg_seconds < 60 then ne.sugg_seconds || ' s'
               when ne.sugg_seconds % 60 = 0 then (ne.sugg_seconds / 60) || ' min' else (ne.sugg_seconds / 60) || ':' || lpad((ne.sugg_seconds % 60)::text, 2, '0') || ' min' end,
          it.rest_seconds, null, it.superset_next,
          case when ne.sugg_seconds is null then null else coalesce(it.ws_old, ne.sugg_seconds) end);
      delete from plan_items where id = it.id;
      n := n + 1;
    end loop;
    if n = 0 then raise exception 'not_in_plan'; end if;
    new_name := ne.name;
  end if;
  update pain_reports set status = 'resolved', resolved_at = now(), updated_at = now(), coach_note = public._limpio(p_note, 200), changed_to = new_name, changed_count = n where id = p_id;
  -- si avisó lo mismo en otros días del plan y ya se cambió, esos quedan resueltos también (sin otro aviso)
  if p_to is not null then
    update pain_reports set status = 'resolved', resolved_at = now(), updated_at = now(), changed_to = new_name, client_notified_at = now(), client_seen_at = now()
      where client_id = r.client_id and exercise_id = r.exercise_id and status = 'open';
  end if;
  return n;
end $$;
