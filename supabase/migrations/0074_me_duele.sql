-- 0074 (31-dic, pedido de Cristian): "Me duele". En un ejercicio de su rutina el cliente dice dónde y qué tanto le molesta; a Yeff le
-- sale en su panel (y notificación) y ahí mismo lo cambia por otro ejercicio en TODO el plan activo de ese cliente, con un mensaje.
--   pain_reports: un reporte abierto por ejercicio del plan. Cliente y coach lo leen; se escribe solo con las funciones.
--   Cambiar = poner una fila nueva con el otro ejercicio en el mismo sitio y quitar la vieja: así las series ya registradas se
--   conservan en el historial con su nombre (igual que "quitar ejercicio" del 24-dic) y no se mezclan con las del nuevo. El peso
--   objetivo se borra: el del ejercicio anterior no sirve para el nuevo.
-- Solo agrega: compatible con el código de main.
-- Revertir: drop function report_pain(uuid, text, int, text), cancel_pain(uuid), resolve_pain(uuid, uuid, text), see_pain(uuid),
--             pain_coach_targets(uuid), pain_client_targets(uuid); drop table pain_reports;

create table if not exists public.pain_reports (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces,
  client_id uuid not null references public.clients on delete cascade,
  plan_item_id uuid references public.plan_items on delete set null,
  exercise_id uuid references public.exercises on delete set null,   -- el del plan (el que Yeff cambiaría)
  exercise_name text not null,                                       -- el que estaba haciendo (puede ser un sustituto)
  area text not null check (area in ('cuello', 'hombro', 'codo', 'muneca', 'pecho', 'espalda_alta', 'espalda_baja', 'abdomen', 'cadera', 'rodilla', 'tobillo', 'otra')),
  level smallint not null check (level between 1 and 3),             -- 1 leve, 2 moderada, 3 fuerte
  note text check (note is null or length(note) <= 200),
  status text not null default 'open' check (status in ('open', 'resolved', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz,
  coach_note text check (coach_note is null or length(coach_note) <= 200),
  changed_to text,                                                   -- nombre del ejercicio nuevo, si Yeff lo cambió
  changed_count int not null default 0,
  coach_notified_at timestamptz, client_notified_at timestamptz, client_seen_at timestamptz
);
create unique index if not exists one_open_pain_per_item on public.pain_reports (client_id, plan_item_id) where status = 'open';
create index if not exists pain_ws_open on public.pain_reports (workspace_id, status, created_at desc);
create index if not exists pain_client on public.pain_reports (client_id, created_at desc);
alter table public.pain_reports enable row level security;
drop policy if exists pain_coach_read on public.pain_reports;
create policy pain_coach_read on public.pain_reports for select using (workspace_id = (select public.my_workspace()) and (select public.my_role()) = 'coach');
drop policy if exists pain_client_read on public.pain_reports;
create policy pain_client_read on public.pain_reports for select using (client_id = (select public.my_client_id()));
revoke insert, update, delete on public.pain_reports from anon, authenticated;
revoke select on public.pain_reports from anon;

create or replace function public._limpio(t text, n int) returns text language sql immutable set search_path = public as $$
  select nullif(left(btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')), n), '')
$$;

-- El cliente avisa (o corrige lo que ya avisó de ese ejercicio). Si la molestia sube de nivel, se le vuelve a notificar a Yeff.
create or replace function public.report_pain(p_item uuid, p_area text, p_level int, p_note text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_client_id(); it record; nm text; rid uuid;
begin
  if cid is null or not public.client_has_feature('training') then raise exception 'not_allowed'; end if;
  select pi.workspace_id, pi.exercise_id, e.name into it from plan_items pi join exercises e on e.id = pi.exercise_id
    join plan_days pd on pd.id = pi.plan_day_id join training_plans tp on tp.id = pd.plan_id and tp.status = 'active'
    where pi.id = p_item and pi.client_id = cid;
  if it.exercise_id is null then raise exception 'item_not_found'; end if;
  select s.to_name into nm from exercise_swaps s join workout_logs w on w.id = s.workout_log_id
    where s.client_id = cid and s.plan_item_id = p_item and w.log_date = (now() at time zone 'America/Bogota')::date;
  update pain_reports set area = p_area, level = p_level, note = public._limpio(p_note, 200), exercise_name = coalesce(nm, it.name), updated_at = now(),
      coach_notified_at = case when p_level > level then null else coach_notified_at end
    where client_id = cid and plan_item_id = p_item and status = 'open' returning id into rid;
  if rid is not null then return rid; end if;
  if (select count(*) from pain_reports where client_id = cid and created_at > now() - interval '1 day') >= 12 then raise exception 'too_many'; end if;
  insert into pain_reports (workspace_id, client_id, plan_item_id, exercise_id, exercise_name, area, level, note)
    values (it.workspace_id, cid, p_item, it.exercise_id, coalesce(nm, it.name), p_area, p_level, public._limpio(p_note, 200)) returning id into rid;
  return rid;
end $$;

-- "Ya no me duele": el cliente retira su aviso mientras Yeff no lo haya resuelto.
create or replace function public.cancel_pain(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update pain_reports set status = 'cancelled', updated_at = now() where id = p_id and client_id = public.my_client_id() and status = 'open';
  if not found then raise exception 'not_open'; end if;
end $$;

-- Yeff responde: con mensaje, cambiando el ejercicio, o las dos. Devuelve en cuántos días del plan lo cambió.
create or replace function public.resolve_pain(p_id uuid, p_to uuid default null, p_note text default null) returns int
language plpgsql security definer set search_path = public as $$
declare ws uuid := public.my_workspace(); r record; ne record; it record; n int := 0;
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
  end if;
  update pain_reports set status = 'resolved', resolved_at = now(), updated_at = now(), coach_note = public._limpio(p_note, 200), changed_to = case when p_to is not null then ne.name end, changed_count = n where id = p_id;
  -- si avisó lo mismo en otros días del plan y ya se cambió, esos quedan resueltos también (sin otro aviso)
  if p_to is not null then
    update pain_reports set status = 'resolved', resolved_at = now(), updated_at = now(), changed_to = ne.name, client_notified_at = now(), client_seen_at = now()
      where client_id = r.client_id and exercise_id = r.exercise_id and status = 'open';
  end if;
  return n;
end $$;

create or replace function public.see_pain(p_id uuid) returns void language sql security definer set search_path = public as $$
  update pain_reports set client_seen_at = now() where id = p_id and client_id = public.my_client_id() and status = 'resolved' and client_seen_at is null
$$;

-- Notificaciones: a Yeff al avisar (una vez por aviso o si empeora); al cliente cuando Yeff cambia el ejercicio o le escribe.
create or replace function public.pain_coach_targets(p_id uuid) returns table (client_name text, client_id uuid, exercise text, area text, level int, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_client_id(); r record;
begin
  if cid is null then return; end if;
  update pain_reports pr set coach_notified_at = now() where pr.id = p_id and pr.client_id = cid and pr.status = 'open' and pr.coach_notified_at is null and pr.updated_at > now() - interval '10 minutes';
  if not found then return; end if;
  select pr.*, p.full_name into r from pain_reports pr join clients c on c.id = pr.client_id join profiles p on p.id = c.profile_id where pr.id = p_id;
  return query select coalesce(nullif(r.full_name, ''), 'Un cliente'), r.client_id, r.exercise_name, r.area, r.level::int, ps.endpoint, ps.p256dh, ps.auth
    from push_subscriptions ps join profiles pc on pc.id = ps.profile_id where pc.role = 'coach' and ps.workspace_id = r.workspace_id;
end $$;
create or replace function public.pain_client_targets(p_id uuid) returns table (exercise text, changed_to text, note text, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  if public.my_role() is distinct from 'coach' then return; end if;
  update pain_reports pr set client_notified_at = now() where pr.id = p_id and pr.workspace_id = public.my_workspace() and pr.status = 'resolved' and pr.client_notified_at is null
    and pr.resolved_at > now() - interval '10 minutes' and (pr.changed_to is not null or pr.coach_note is not null) returning pr.* into r;
  if r.id is null then return; end if;
  return query select r.exercise_name, r.changed_to, r.coach_note, ps.endpoint, ps.p256dh, ps.auth from push_subscriptions ps join clients c on c.profile_id = ps.profile_id where c.id = r.client_id;
end $$;

do $$ declare f text; begin
  foreach f in array array['report_pain(uuid, text, int, text)', 'cancel_pain(uuid)', 'resolve_pain(uuid, uuid, text)', 'see_pain(uuid)', 'pain_coach_targets(uuid)', 'pain_client_targets(uuid)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon'; execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pain_reports') then
    alter publication supabase_realtime add table public.pain_reports;
  end if;
end $$;
