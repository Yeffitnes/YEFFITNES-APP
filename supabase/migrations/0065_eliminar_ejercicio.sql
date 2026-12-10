-- 0065 (10-dic, pedido de Cristian): "Eliminar ejercicio" en vez de "Archivar". Un ejercicio que está dentro de rutinas o planes
-- no se puede borrar directo (las llaves de template_items y plan_items lo impiden), así que esto lo quita de ahí y lo borra.
--   exercise_usage(id): cuántas rutinas y cuántos planes de clientes lo tienen (para avisarle a Yeff antes de borrar).
--   delete_exercise(id): solo el coach de su espacio; quita el ejercicio de las rutinas del catálogo y de los planes de clientes
--   (activos y terminados) y lo borra. El historial de entrenos no se pierde (set_logs guarda el nombre del ejercicio).
-- Borrar el plan de un cliente no necesita migración: el coach ya puede borrar training_plans (política tp_coach) y sus días y
-- ejercicios se van en cascada; el historial queda (workout_logs y set_logs pasan a "sin día").
-- Revertir: drop function delete_exercise(uuid); drop function exercise_usage(uuid);

create or replace function public.exercise_usage(p_ex uuid) returns table (routines int, plans int, clients int)
language sql stable security definer set search_path = public as $$
  select (select count(distinct ti.template_id)::int from template_items ti join routine_templates rt on rt.id = ti.template_id
            where ti.exercise_id = p_ex and rt.active),
         (select count(distinct pd.plan_id)::int from plan_items pi join plan_days pd on pd.id = pi.plan_day_id join training_plans tp on tp.id = pd.plan_id
            where pi.exercise_id = p_ex and tp.status = 'active'),
         (select count(distinct pi.client_id)::int from plan_items pi join plan_days pd on pd.id = pi.plan_day_id join training_plans tp on tp.id = pd.plan_id
            where pi.exercise_id = p_ex and tp.status = 'active')
  where public.my_role() = 'coach' and exists (select 1 from exercises e where e.id = p_ex and e.workspace_id = public.my_workspace())
$$;
revoke all on function public.exercise_usage(uuid) from public, anon;
grant execute on function public.exercise_usage(uuid) to authenticated;

create or replace function public.delete_exercise(p_ex uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not allowed'; end if;
  if not exists (select 1 from exercises where id = p_ex and workspace_id = public.my_workspace()) then raise exception 'not found'; end if;
  delete from template_items where exercise_id = p_ex;
  delete from plan_items where exercise_id = p_ex;
  delete from exercises where id = p_ex;
end $$;
revoke all on function public.delete_exercise(uuid) from public, anon;
grant execute on function public.delete_exercise(uuid) to authenticated;
