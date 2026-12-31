-- PROTEGER LAS COPIAS DEL 10-DIC. No borra ni cambia ningún dato: solo cierra el acceso desde fuera a las tablas "respaldo_20261210...".
-- La app no usa esas tablas. Tú las sigues viendo desde Supabase. Se puede correr dos veces.
do $$
declare t record; antes text := '';
begin
  for t in select c.oid, c.relname, c.relrowsecurity as rls,
      has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select') as permiso
    from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relname like 'respaldo\_20261210%' loop
    antes := antes || t.relname || '=' || case when t.permiso and not t.rls then 'ABIERTA' else 'cerrada' end || ';';
    execute format('alter table public.%I enable row level security', t.relname);
    execute format('revoke all on public.%I from public, anon, authenticated', t.relname);
  end loop;
  perform set_config('yf.antes', antes, false);
end $$;
select c.relname as tabla, (regexp_match(current_setting('yf.antes', true), c.relname || '=([^;]+);'))[1] as antes,
  case when c.relrowsecurity and not has_table_privilege('anon', c.oid, 'select') and not has_table_privilege('authenticated', c.oid, 'select') then 'cerrada' else 'ABIERTA' end as ahora,
  (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from public.%I', c.relname), false, true, '')))[1]::text as filas,
  (select count(*) from public.exercises) as ejercicios_en_la_app
from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relname like 'respaldo\_20261210%' order by 1;
