-- 0073 (31-dic, pedido de Cristian): "Entrar a la llamada". Yeff guarda UNA VEZ su enlace (Meet, Zoom, Teams…) y al cliente le sale
-- un botón en la tarjeta de su sesión desde 15 minutos antes.
--   coach_settings: una fila por espacio, solo la ve y la cambia el coach. El cliente NO la lee: pide el enlace con my_call_url(),
--   que solo responde si está activo y tiene una sesión reservada que empieza en menos de 48 h y no ha terminado.
-- Solo agrega: compatible con el código de main.
-- Revertir: drop function my_call_url(); drop function set_call_url(text); drop table coach_settings;

create table if not exists public.coach_settings (
  workspace_id uuid primary key references public.workspaces on delete cascade,
  call_url text check (call_url is null or (length(call_url) <= 500 and call_url ~ '^https://[^\s"<>]+\.[^\s"<>]+$')),
  updated_at timestamptz not null default now()
);
alter table public.coach_settings enable row level security;
drop policy if exists cs_coach_read on public.coach_settings;
create policy cs_coach_read on public.coach_settings for select using (workspace_id = public.my_workspace() and public.my_role() = 'coach');
revoke insert, update, delete on public.coach_settings from anon, authenticated;   -- se guarda solo con set_call_url
revoke select on public.coach_settings from anon;

create or replace function public.set_call_url(p_url text) returns text
language plpgsql security definer set search_path = public as $$
declare ws uuid := public.my_workspace(); u text := nullif(btrim(coalesce(p_url, '')), '');
begin
  if public.my_role() is distinct from 'coach' or ws is null then raise exception 'not_allowed'; end if;
  if u is not null and (length(u) > 500 or u !~ '^https://[^\s"<>]+\.[^\s"<>]+$') then raise exception 'bad_url'; end if;
  insert into coach_settings (workspace_id, call_url) values (ws, u) on conflict (workspace_id) do update set call_url = excluded.call_url, updated_at = now();
  return u;
end $$;
revoke all on function public.set_call_url(text) from public, anon;
grant execute on function public.set_call_url(text) to authenticated;

create or replace function public.my_call_url() returns text
language sql stable security definer set search_path = public as $$
  select cs.call_url from clients c join coach_settings cs on cs.workspace_id = c.workspace_id
  where c.id = public.my_client_id() and c.status = 'active' and exists (
    select 1 from bookings b join availability_slots s on s.id = b.slot_id
    where b.client_id = c.id and b.status = 'confirmed' and s.starts_at < now() + interval '48 hours' and s.starts_at + make_interval(mins => s.duration_min) > now())
$$;
revoke all on function public.my_call_url() from public, anon;
grant execute on function public.my_call_url() to authenticated;
