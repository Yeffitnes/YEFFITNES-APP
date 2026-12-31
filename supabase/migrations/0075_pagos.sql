-- 0075 (31-dic, pedido de Cristian): control de pagos para Yeff. La app NO cobra ni mueve dinero: solo lleva la cuenta de lo que le
-- pagaron por fuera (Nequi, efectivo…), y al registrar un pago renueva el plan.
--   payments: cada pago. client_billing: cuánto paga cada cliente al mes y cuándo se le recordó. coach_settings.pay_info: los datos
--   para pagar que Yeff quiere poner en el recordatorio. Solo los ve el coach del espacio; se escriben solo con las funciones.
--   Renovar: si el plan ya venció, cuenta desde hoy (regla del 12-nov); si paga antes, los días se suman al final y no pierde ninguno.
--   Deshacer un pago devuelve la fecha del plan solo si nada la ha cambiado después.
-- Solo agrega: compatible con el código de main (renew_plan sigue igual).
-- Revertir: drop function register_payment(uuid, uuid, int, text, date, int, text), void_payment(uuid), set_client_price(uuid, int),
--             mark_pay_reminded(uuid), set_pay_info(text); drop table payments, client_billing; alter table coach_settings drop column pay_info;

create table if not exists public.payments (
  id uuid primary key,                                    -- lo pone el celular: dos toques seguidos no crean dos pagos
  workspace_id uuid not null references public.workspaces,
  client_id uuid not null references public.clients on delete cascade,
  amount int not null check (amount between 1 and 100000000),   -- pesos colombianos, sin centavos
  method text not null check (method in ('nequi', 'daviplata', 'transferencia', 'efectivo', 'tarjeta', 'otro')),
  paid_on date not null,
  months int not null default 1 check (months between 0 and 12),  -- 0 = solo se anota, no renueva
  plan_name text,
  note text check (note is null or length(note) <= 160),
  since_before date, since_after date,                    -- para deshacer
  created_at timestamptz not null default now(),
  voided_at timestamptz
);
create index if not exists payments_ws_day on public.payments (workspace_id, paid_on desc);
create index if not exists payments_client on public.payments (client_id, paid_on desc);
create table if not exists public.client_billing (
  client_id uuid primary key references public.clients on delete cascade,
  workspace_id uuid not null references public.workspaces,
  price int check (price between 1 and 100000000),
  reminded_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists client_billing_ws on public.client_billing (workspace_id);
alter table public.coach_settings add column if not exists pay_info text check (pay_info is null or length(pay_info) <= 240);

alter table public.payments enable row level security; alter table public.client_billing enable row level security;
drop policy if exists pay_coach_read on public.payments;
create policy pay_coach_read on public.payments for select using (workspace_id = (select public.my_workspace()) and (select public.my_role()) = 'coach');
drop policy if exists bill_coach_read on public.client_billing;
create policy bill_coach_read on public.client_billing for select using (workspace_id = (select public.my_workspace()) and (select public.my_role()) = 'coach');
revoke insert, update, delete on public.payments, public.client_billing from anon, authenticated;
revoke select on public.payments, public.client_billing from anon;

create or replace function public._coach_client(p_client uuid) returns uuid language plpgsql stable security definer set search_path = public as $$
declare ws uuid := public.my_workspace();
begin
  if public.my_role() is distinct from 'coach' or ws is null then raise exception 'not_allowed'; end if;
  if not exists (select 1 from clients where id = p_client and workspace_id = ws) then raise exception 'not_found'; end if;
  return ws;
end $$;

create or replace function public.register_payment(p_id uuid, p_client uuid, p_amount int, p_method text, p_paid_on date, p_months int default 1, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare ws uuid := public._coach_client(p_client); today date := (now() at time zone 'America/Bogota')::date; c record; ns date; old record;
begin
  if p_id is null or p_paid_on is null or p_paid_on > today or p_paid_on < today - 730 or p_months is null or p_months not between 0 and 12 then raise exception 'bad_input'; end if;
  select cl.id, cl.plan_since, cl.plan_id, pl.name into c from clients cl left join plans pl on pl.id = cl.plan_id where cl.id = p_client for update of cl;
  select * into old from payments where id = p_id;
  if old.id is not null then   -- el mismo toque llegó dos veces
    if old.client_id <> p_client or old.workspace_id <> ws then raise exception 'bad_input'; end if;
    return jsonb_build_object('id', old.id, 'since', c.plan_since, 'repeated', true);
  end if;
  if p_months > 0 then
    if c.plan_id is null then raise exception 'no_plan'; end if;
    ns := case when c.plan_since is null or c.plan_since + 30 <= today then today else c.plan_since + 30 end + 30 * (p_months - 1);
    if ns > today + 400 then raise exception 'too_far'; end if;
    update clients set plan_since = ns, plan_expiry_notified_on = null where id = p_client;
  end if;
  insert into payments (id, workspace_id, client_id, amount, method, paid_on, months, plan_name, note, since_before, since_after)
    values (p_id, ws, p_client, p_amount, p_method, p_paid_on, p_months, c.name, public._limpio(p_note, 160), case when p_months > 0 then c.plan_since end, ns);
  insert into client_billing (client_id, workspace_id, price) values (p_client, ws, case when p_months > 0 then greatest(1, round(p_amount::numeric / p_months))::int end)
    on conflict (client_id) do update set price = coalesce(client_billing.price, excluded.price), reminded_at = null, updated_at = now();
  return jsonb_build_object('id', p_id, 'since', coalesce(ns, c.plan_since), 'repeated', false);
end $$;

create or replace function public.void_payment(p_id uuid) returns boolean   -- true = además devolvió la fecha del plan
language plpgsql security definer set search_path = public as $$
declare p record; back boolean := false;
begin
  if public.my_role() is distinct from 'coach' then raise exception 'not_allowed'; end if;
  select * into p from payments where id = p_id and workspace_id = public.my_workspace() for update;
  if p.id is null then raise exception 'not_found'; end if;
  if p.voided_at is not null then return false; end if;
  update payments set voided_at = now() where id = p_id;
  if p.since_after is not null then
    update clients set plan_since = p.since_before where id = p.client_id and plan_id is not null and plan_since = p.since_after and p.since_before is not null; back := found;
  end if;
  return back;
end $$;

create or replace function public.set_client_price(p_client uuid, p_price int) returns void language plpgsql security definer set search_path = public as $$
declare ws uuid := public._coach_client(p_client);
begin
  insert into client_billing (client_id, workspace_id, price) values (p_client, ws, p_price) on conflict (client_id) do update set price = excluded.price, updated_at = now();
end $$;
create or replace function public.mark_pay_reminded(p_client uuid) returns void language plpgsql security definer set search_path = public as $$
declare ws uuid := public._coach_client(p_client);
begin
  insert into client_billing (client_id, workspace_id, reminded_at) values (p_client, ws, now()) on conflict (client_id) do update set reminded_at = now();
end $$;
create or replace function public.set_pay_info(p_text text) returns void language plpgsql security definer set search_path = public as $$
declare ws uuid := public.my_workspace(); t text := nullif(btrim(coalesce(p_text, '')), '');
begin
  if public.my_role() is distinct from 'coach' or ws is null then raise exception 'not_allowed'; end if;
  if length(t) > 240 then raise exception 'too_long'; end if;
  insert into coach_settings (workspace_id, pay_info) values (ws, t) on conflict (workspace_id) do update set pay_info = excluded.pay_info, updated_at = now();
end $$;
do $$ declare f text; begin
  revoke all on function public._coach_client(uuid) from public, anon, authenticated;
  foreach f in array array['register_payment(uuid, uuid, int, text, date, int, text)', 'void_payment(uuid)', 'set_client_price(uuid, int)', 'mark_pay_reminded(uuid)', 'set_pay_info(text)'] loop
    execute 'revoke all on function public.' || f || ' from public, anon'; execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
