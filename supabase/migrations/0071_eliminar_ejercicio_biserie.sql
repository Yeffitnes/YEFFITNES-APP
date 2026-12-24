-- 0071 (24-dic): al eliminar un ejercicio que cerraba una biserie, el de arriba quedaba unido al siguiente ejercicio, que no era su
-- pareja (A+B y C suelto: al borrar B quedaba A+C). Ahora delete_exercise suelta esa unión antes de borrar, en rutinas y en planes.
-- En una triserie, si se borra el del medio, los otros dos siguen juntos.
-- No arregla uniones que ya hubieran quedado mal: no hay cómo distinguirlas de una biserie armada a propósito.
-- Necesita la 0067. Compatible con main (misma función, mismos permisos).
-- Revertir: volver a crear delete_exercise con el texto de la 0065.
create or replace function public.delete_exercise(p_ex uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not allowed'; end if;
  if not exists (select 1 from exercises where id = p_ex and workspace_id = public.my_workspace()) then raise exception 'not found'; end if;
  -- Se suelta el ejercicio que queda (t) si entre él y el siguiente que queda se borra uno que cerraba el grupo (d).
  update template_items t set superset_next = false
    where t.superset_next and t.exercise_id <> p_ex and exists (
      select 1 from template_items d where d.template_id = t.template_id and d.exercise_id = p_ex and not d.superset_next and d.position > t.position
        and not exists (select 1 from template_items m where m.template_id = t.template_id and m.exercise_id <> p_ex and m.position > t.position and m.position < d.position));
  update plan_items t set superset_next = false
    where t.superset_next and t.exercise_id <> p_ex and exists (
      select 1 from plan_items d where d.plan_day_id = t.plan_day_id and d.exercise_id = p_ex and not d.superset_next and d.position > t.position
        and not exists (select 1 from plan_items m where m.plan_day_id = t.plan_day_id and m.exercise_id <> p_ex and m.position > t.position and m.position < d.position));
  delete from template_items where exercise_id = p_ex;
  delete from plan_items where exercise_id = p_ex;
  delete from exercises where id = p_ex;
end $$;
revoke all on function public.delete_exercise(uuid) from public, anon;
grant execute on function public.delete_exercise(uuid) to authenticated;
