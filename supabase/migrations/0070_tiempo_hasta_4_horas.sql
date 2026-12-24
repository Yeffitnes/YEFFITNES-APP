-- 0070 (23-dic, pedido de Cristian): el tiempo de un ejercicio también en minutos ("cardio de 30 minutos o una hora"). La app lo
-- muestra en min o s y lo guarda en segundos; el máximo pasa de 60 min a 4 horas (14400 s) en rutinas, planes y catálogo, y lo que
-- aguantó el cliente en una serie hasta 5 horas.
-- Compatible con main. Revertir: volver a poner los límites de la 0068/0069 (between 5 and 3600; set_logs between 0 and 7200),
-- solo si ninguna fila pasa de esos valores.
alter table public.template_items drop constraint if exists template_items_work_seconds_check,
  add constraint template_items_work_seconds_check check (work_seconds between 5 and 14400);
alter table public.plan_items drop constraint if exists plan_items_work_seconds_check,
  add constraint plan_items_work_seconds_check check (work_seconds between 5 and 14400);
alter table public.exercises drop constraint if exists exercises_sugg_seconds_check,
  add constraint exercises_sugg_seconds_check check (sugg_seconds between 5 and 14400);
alter table public.set_logs drop constraint if exists set_logs_seconds_check,
  add constraint set_logs_seconds_check check (seconds between 0 and 18000);
