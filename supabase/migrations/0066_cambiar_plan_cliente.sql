-- 0066 (18-dic, reporte de Cristian: "cancelé el plan, dijo 'Plan actualizado' y no cambió nada"). Asignar o quitar el plan de
-- un cliente se hacía escribiendo directo en clients desde el navegador; si la base no guardaba la fila (por ejemplo, por las reglas
-- de acceso), no devolvía error y la pantalla celebraba igual. Ahora pasa por esta función, que confirma o falla con un motivo:
--   set_client_plan(cliente, plan | null): solo el coach del espacio; con plan lo activa, sin plan lo deja "pendiente" (todo bloqueado).
--   Devuelve el estado que quedó guardado. 'not_found' si el cliente no es de su espacio; 'bad_plan' si el plan no es de su espacio.
-- Los disparadores de siempre siguen actuando (plan_since, activated_at). Compatible con main (solo agrega una función).
-- Revertir: drop function set_client_plan(uuid, uuid);

create or replace function public.set_client_plan(p_client uuid, p_plan uuid) returns text
language plpgsql security definer set search_path = public as $$
declare st text;
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not_allowed'; end if;
  if p_plan is not null and not exists (select 1 from plans where id = p_plan and workspace_id = public.my_workspace()) then raise exception 'bad_plan'; end if;
  update clients set plan_id = p_plan, status = case when p_plan is null then 'pending' else 'active' end
    where id = p_client and workspace_id = public.my_workspace()
    returning status into st;
  if st is null then raise exception 'not_found'; end if;
  return st;
end $$;
revoke all on function public.set_client_plan(uuid, uuid) from public, anon;
grant execute on function public.set_client_plan(uuid, uuid) to authenticated;
