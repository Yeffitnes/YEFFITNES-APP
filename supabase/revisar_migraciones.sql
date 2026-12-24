-- Revisar qué migraciones están corridas en la base real (SOLO LECTURA, no cambia nada). Pegar en el SQL Editor de Supabase.
-- Da "sí" o "NO" por migración. Al agregar una migración nueva, agrega aquí su línea (algo que esa migración deja en la base).
select m.migracion, case when m.ok then 'sí' else 'NO' end as corrida
from (values
  ('0062', exists (select 1 from pg_proc where proname = 'due_week_summary_cron')),
  ('0063', exists (select 1 from pg_proc where proname = 'due_session_notices_cron')),
  ('0064', exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'estandar_0064_backup')),
  ('0065', exists (select 1 from pg_proc where proname = 'delete_exercise')),
  ('0066', exists (select 1 from pg_proc where proname = 'set_client_plan')),
  ('0067', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'plan_items' and column_name = 'superset_next')),
  ('0068', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'plan_items' and column_name = 'work_seconds')),
  ('0069', exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'exercises' and column_name = 'sugg_seconds')),
  ('0070', exists (select 1 from pg_constraint where conname = 'plan_items_work_seconds_check' and pg_get_constraintdef(oid) like '%14400%')),
  ('0071', exists (select 1 from pg_proc where proname = 'delete_exercise' and prosrc like '%superset_next%'))
) as m(migracion, ok)
order by m.migracion;
