-- 0072 (31-dic, pedido de Cristian): el cliente CONFIRMA su sesión ("Ahí estaré") o avisa que NO PUEDE, y Yeff lo ve al instante.
--   client_reply: null = sin responder, 'yes' = va, 'no' = no puede (con motivo opcional). Se puede cambiar hasta que empiece.
--   "No puedo" NO libera el horario: desde el 29-oct, pasados 10 min de reservar, el cambio lo decide Yeff (cancela y el horario
--   vuelve a quedar libre, con el aviso al cliente que ya existía).
--   A Yeff le llega notificación solo del "no puedo" (y si después dice que sí), no de cada confirmación: esas las ve en el panel.
--   Recordatorios (función de la 0063): a quien no ha respondido le piden confirmar; a quien dijo que no puede ya no se le
--   recuerda; el resumen de Yeff dice cuántos confirmaron. La 0027 (1 hora antes) se salta igual a quien dijo que no.
-- Solo agrega: compatible con el código de main.
-- Revertir: drop function answer_booking(uuid, text, text); drop function booking_answer_targets(uuid);
--           volver a correr due_session_notices_cron de la 0063 y due_reminders de la 0027;
--           alter table bookings drop column client_reply, drop column client_replied_at, drop column client_reply_note,
--             drop column client_reply_pushed, drop column client_reply_pushed_at;

alter table public.bookings
  add column if not exists client_reply text check (client_reply in ('yes', 'no')),
  add column if not exists client_replied_at timestamptz,
  add column if not exists client_reply_note text check (client_reply_note is null or length(client_reply_note) <= 160),
  add column if not exists client_reply_pushed text,          -- última respuesta que se le notificó a Yeff
  add column if not exists client_reply_pushed_at timestamptz;

create or replace function public.answer_booking(p_booking uuid, p_reply text, p_note text default null) returns void
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_client_id(); st timestamptz; cur text;
begin
  if cid is null then raise exception 'not_allowed'; end if;
  if p_reply is null or p_reply not in ('yes', 'no') then raise exception 'bad_input'; end if;
  select b.status, s.starts_at into cur, st from bookings b join availability_slots s on s.id = b.slot_id where b.id = p_booking and b.client_id = cid for update of b;
  if cur is null then raise exception 'not_found'; end if;
  if cur <> 'confirmed' then raise exception 'not_confirmed'; end if;
  if st <= now() then raise exception 'already_started'; end if;
  update bookings set client_reply = p_reply, client_replied_at = now(),
    client_reply_note = case when p_reply = 'no' then nullif(left(btrim(regexp_replace(coalesce(p_note, ''), '\s+', ' ', 'g')), 160), '') end
    where id = p_booking;
end $$;
revoke all on function public.answer_booking(uuid, text, text) from public, anon;
grant execute on function public.answer_booking(uuid, text, text) to authenticated;

-- ¿A qué teléfonos de Yeff avisar? Solo si la respuesta es un cambio que le importa: "no puedo", o "sí puedo" después de un "no
-- puedo" que ya se le avisó. Una vez por cambio y con al menos 1 minuto entre avisos de la misma sesión.
create or replace function public.booking_answer_targets(p_booking uuid) returns table (client_name text, starts_at timestamptz, reply text, note text, endpoint text, p256dh text, auth text)
language plpgsql security definer set search_path = public as $$
declare cid uuid := public.my_client_id(); b record;
begin
  if cid is null then return; end if;
  update bookings set client_reply_pushed = client_reply, client_reply_pushed_at = now()
    where id = p_booking and client_id = cid and status = 'confirmed' and client_replied_at > now() - interval '10 minutes'
      and client_reply is distinct from client_reply_pushed and (client_reply = 'no' or client_reply_pushed = 'no')
      and (client_reply_pushed_at is null or client_reply_pushed_at < now() - interval '1 minute');
  if not found then return; end if;
  select bk.workspace_id, bk.client_reply, bk.client_reply_note, s.starts_at, p.full_name into b
    from bookings bk join availability_slots s on s.id = bk.slot_id join clients c on c.id = bk.client_id join profiles p on p.id = c.profile_id where bk.id = p_booking;
  return query select coalesce(nullif(b.full_name, ''), 'Un cliente'), b.starts_at, b.client_reply, b.client_reply_note, ps.endpoint, ps.p256dh, ps.auth
    from push_subscriptions ps join profiles pc on pc.id = ps.profile_id where pc.role = 'coach' and ps.workspace_id = b.workspace_id;
end $$;
revoke all on function public.booking_answer_targets(uuid) from public, anon;
grant execute on function public.booking_answer_targets(uuid) to authenticated;

-- La de la 0063, con la respuesta del cliente
create or replace function public.due_session_notices_cron(p_secret text, p_kind text)
returns table (endpoint text, p256dh text, auth text, title text, body text, url text, tag text)
language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'America/Bogota')::date; d date; r record; w record; tomorrow boolean;
begin
  if not public._cron_ok(p_secret) then raise exception 'not_allowed'; end if;
  if p_kind not in ('morning', 'midday', 'night') then return; end if;
  tomorrow := p_kind <> 'morning';
  d := case when tomorrow then today + 1 else today end;

  -- Cliente: una por reserva y por momento (mediodía, noche, mañana del día)
  for r in select b.id, c.profile_id, s.starts_at, s.kind, b.client_reply from bookings b
           join availability_slots s on s.id = b.slot_id join clients c on c.id = b.client_id
           where b.status = 'confirmed' and b.client_reply is distinct from 'no' and (s.starts_at at time zone 'America/Bogota')::date = d and s.starts_at > now() + interval '60 minutes'
  loop
    insert into reminder_log (kind, ref) values ('sess-' || p_kind, r.id::text) on conflict do nothing;
    if found then return query select ps.endpoint, ps.p256dh, ps.auth,
      (case when tomorrow then 'Mañana tienes sesión con Yeff' else 'Hoy tienes sesión con Yeff' end)::text,
      ('A las ' || public._hora_co(r.starts_at) || ' · ' || (case r.kind when 'initial' then 'llamada inicial' when 'followup' then 'seguimiento' else 'sesión' end)
        || (case when r.client_reply is null then '. Entra y confirma que vas.' when tomorrow then '. Te esperamos.' else '. Te avisamos 1 hora antes.' end))::text,
      (case when r.client_reply is null then '/inicio' else '/inicio/agenda' end)::text, ('sess-' || r.id)::text
      from push_subscriptions ps where ps.profile_id = r.profile_id; end if;
  end loop;

  -- Yeff: un solo aviso con todas las sesiones del día (por espacio)
  for w in select b.workspace_id, count(*)::int as n, count(*) filter (where b.client_reply = 'yes')::int as yes,
             string_agg(coalesce(nullif(split_part(p.full_name, ' ', 1), ''), 'Cliente') || ' ' || public._hora_co(s.starts_at) || (case b.client_reply when 'yes' then ' (confirmó)' when 'no' then ' (no puede)' else '' end), ', ' order by s.starts_at) as txt
           from bookings b join availability_slots s on s.id = b.slot_id join clients c on c.id = b.client_id join profiles p on p.id = c.profile_id
           where b.status = 'confirmed' and (s.starts_at at time zone 'America/Bogota')::date = d and s.starts_at > now()
           group by b.workspace_id
  loop
    insert into reminder_log (kind, ref) values ('sess-coach-' || p_kind, w.workspace_id || ':' || d) on conflict do nothing;
    if found then return query select ps.endpoint, ps.p256dh, ps.auth,
      ((case when tomorrow then 'Mañana: ' else 'Hoy: ' end) || w.n || (case when w.n = 1 then ' sesión agendada' else ' sesiones agendadas' end))::text,
      ((case when w.yes > 0 then w.yes || ' de ' || w.n || ' confirmaron. ' else '' end) || left(w.txt, 150) || '.')::text, '/coach#sesiones'::text, ('sess-coach-' || d)::text
      from push_subscriptions ps join profiles pc on pc.id = ps.profile_id and pc.role = 'coach' where ps.workspace_id = w.workspace_id; end if;
  end loop;
end $$;
revoke all on function public.due_session_notices_cron(text, text) from public;
grant execute on function public.due_session_notices_cron(text, text) to anon, authenticated;

-- La de la 0027, sin recordarle "tu sesión empieza pronto" a quien ya dijo que no puede (create or replace conserva los permisos)
create or replace function public.due_reminders(p_secret text, p_kind text, p_now timestamptz default now())
returns table (endpoint text, p256dh text, auth text, title text, body text, url text, tag text)
language plpgsql security definer set search_path = public as $$
declare d date := (p_now at time zone 'America/Bogota')::date; wd int := extract(isodow from (p_now at time zone 'America/Bogota'))::int; r record;
begin
  if p_secret is null or not exists (select 1 from app_secrets where name = 'cron' and value = p_secret) then return; end if;
  if p_kind not in ('morning', 'midday', 'night', 'session') then return; end if;
  delete from reminder_log where created_at < p_now - interval '10 days';

  if p_kind = 'morning' then
    for r in select c.id, c.profile_id, (select pd.name from plan_days pd join training_plans tp on tp.id = pd.plan_id and tp.status = 'active'
                where tp.client_id = c.id and pd.weekday = wd and 'training' = any(p.features) limit 1) as day_name
             from clients c join plans p on p.id = c.plan_id where c.status = 'active' loop
      insert into reminder_log (kind, ref) values ('morning', r.id || ':' || d) on conflict do nothing;
      if found then return query select s.endpoint, s.p256dh, s.auth, 'Buenos días'::text,
        (case when r.day_name is not null then 'Hoy toca ' || lower(r.day_name) || '. Tú puedes con esto, vamos con toda.' else 'Un día más para cuidarte. Tú puedes con esto.' end)::text,
        '/inicio'::text, 'morning'::text from push_subscriptions s where s.profile_id = r.profile_id; end if;
    end loop;
  end if;

  if p_kind = 'midday' then
    for r in select c.id, c.profile_id from clients c where c.status = 'active' loop
      insert into reminder_log (kind, ref) values ('midday', r.id || ':' || d) on conflict do nothing;
      if found then return query select s.endpoint, s.p256dh, s.auth, 'Espero que tu día vaya muy bien'::text,
        'Recuerda cumplir con tu plan de hoy. Tu coach está pendiente de ti.'::text, '/inicio'::text, 'midday'::text
        from push_subscriptions s where s.profile_id = r.profile_id; end if;
    end loop;
  end if;

  if p_kind = 'night' then
    for r in select c.id, c.profile_id from clients c join plans p on p.id = c.plan_id
             where c.status = 'active' and 'daily_report' = any(p.features)
               and not exists (select 1 from daily_reports x where x.client_id = c.id and x.report_date = d) loop
      insert into reminder_log (kind, ref) values ('night', r.id || ':' || d) on conflict do nothing;
      if found then return query select s.endpoint, s.p256dh, s.auth, 'Cuéntale a tu coach cómo te fue hoy'::text, 'Envía tu reporte diario antes de dormir.'::text, '/inicio'::text, 'report'::text
        from push_subscriptions s where s.profile_id = r.profile_id; end if;
    end loop;
  end if;

  if p_kind = 'session' then
    for r in select b.id, b.workspace_id, c.profile_id, pr.full_name, sl.starts_at from bookings b
             join availability_slots sl on sl.id = b.slot_id join clients c on c.id = b.client_id join profiles pr on pr.id = c.profile_id
             where b.status = 'confirmed' and b.client_reply is distinct from 'no' and sl.starts_at > p_now and sl.starts_at <= p_now + interval '60 minutes' loop
      insert into reminder_log (kind, ref) values ('session', r.id::text) on conflict do nothing;
      if found then
        return query select s.endpoint, s.p256dh, s.auth, 'Tu sesión empieza pronto'::text, ('Hoy a las ' || to_char(r.starts_at at time zone 'America/Bogota', 'HH24:MI'))::text, '/inicio/agenda'::text, 'session'::text from push_subscriptions s where s.profile_id = r.profile_id;
        return query select s.endpoint, s.p256dh, s.auth, 'Sesión próxima'::text, (coalesce(r.full_name, 'Un cliente') || ' a las ' || to_char(r.starts_at at time zone 'America/Bogota', 'HH24:MI'))::text, '/coach/agenda'::text, 'session-coach'::text
          from push_subscriptions s join profiles co on co.id = s.profile_id where co.role = 'coach' and s.workspace_id = r.workspace_id;
      end if;
    end loop;
  end if;
end $$;
