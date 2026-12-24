-- 0069 (23-dic, pedido de Cristian): "al crear el ejercicio no sale la opción de tiempo". Desde la 0068 cada ejercicio DE UNA
-- RUTINA se podía contar por tiempo, pero al crear el ejercicio en el catálogo no había cómo decirlo.
--   exercises.sugg_seconds: si tiene valor, el ejercicio se cuenta por tiempo (segundos sugeridos por serie). Al ponerlo en una
--   rutina, la fila sale sola en "Tiempo" con esos segundos (igual que sugg_sets / sugg_reps rellenan series y repeticiones).
-- Compatible con main (columna nueva vacía por defecto).
-- Revertir: alter table public.exercises drop column sugg_seconds;
alter table public.exercises add column if not exists sugg_seconds int check (sugg_seconds between 5 and 3600);
