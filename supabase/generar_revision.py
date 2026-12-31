#!/usr/bin/env python3
"""Genera supabase/revisar_migraciones.sql (30-dic). Corre las migraciones UNA POR UNA en un Postgres desechable y anota qué deja cada una
(tablas, columnas, funciones con su contenido, reglas, índices, disparadores, políticas, permisos, buckets y tiempo real). La consulta que
sale compara eso con la base real y dice, por migración, si está completa. Solo lectura.
Correr después de crear una migración:  python3 supabase/generar_revision.py   (necesita Postgres 16, igual que run_local.sh)"""
import glob, os, subprocess, sys
R = os.path.dirname(os.path.abspath(__file__)); DB = "rev_mig"
def psql(*a, inp=None, db=DB):
    c = (["runuser", "-u", "postgres", "--"] if os.geteuid() == 0 else []) + ["psql", "-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", "-d", db, *a]
    r = subprocess.run(c, input=inp, capture_output=True, text=True, cwd="/tmp")
    if r.returncode: sys.exit("Falló: " + r.stderr[:600])
    return r.stdout
FOTO = open(R + "/tests/foto_base.sql").read().strip()
# Migraciones que solo cargan datos: se miran los datos (Yeff pudo cambiarlos o borrarlos después, por eso basta con que haya alguno).
PRE = "select count(*) from public.exercises where image ~ '^preset:[0-9]+-' and split_part(substr(image, 8), '-', 1)::int "
DATOS = {
  "0002": ("select count(*) from public.plans", "planes"),
  "0040": (PRE + "< 55", "ejercicios con imagen del primer grupo (eran 54; Cristian los borró a propósito el 10-dic)"),
  "0045": (PRE + ">= 55", "ejercicios con imagen del segundo grupo (eran 89; Cristian los borró a propósito el 10-dic)"),
  "0046": (PRE + ">= 55", "ejercicios con imagen del segundo grupo (eran 89; Cristian los borró a propósito el 10-dic)"),
  "0055": ("select count(*) from public.routine_templates where name in ('Pecho y tríceps', 'Espalda y bíceps', 'Pierna completa', 'Funcional')", "de las 4 rutinas base (Yeff pudo borrarlas o cambiarles el nombre)"),
}
def foto(): return {tuple(l.split("|")[:2]): l.split("|")[2] for l in psql(inp="select concat_ws('|', tipo, clave, huella) from (" + FOTO + ") f;").splitlines()}
def main():
    subprocess.run("pg_ctlcluster 16 main start; sleep 2", shell=True, capture_output=True)
    psql("-c", f"drop database if exists {DB}", "-c", f"create database {DB}", db="postgres")
    psql(inp=open(R + "/tests/stub_auth.sql").read())
    # Como Supabase: todo lo nuevo nace abierto para anon y authenticated, y las migraciones lo cierran. Y con tiempo real.
    psql(inp="alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated; create publication supabase_realtime;")
    migs, de, antes = [], {}, foto()
    for f in sorted(glob.glob(R + "/migrations/*.sql")):
        n = os.path.basename(f)[:4]; migs.append(os.path.basename(f)[:-4]); psql(inp=open(f).read())
        if n == "0001": psql(inp="insert into public.workspaces (slug,name,whatsapp) values ('yeffitnes','YEFFITNES TRAINING','573000000000');")
        ahora = foto()
        for k, h in ahora.items():
            if antes.get(k) != h: de[k] = n
        antes = ahora
    piezas = sorted((de[k], k[0], k[1], h) for k, h in antes.items() if k in de)
    assert not any("|" in x or "$pz$" in x for p in piezas for x in p)
    datos = ",\n  ".join(f"('{n}', ({q}), '{t}')" for n, (q, t) in DATOS.items())
    sql = f"""-- REVISAR MIGRACIONES (SOLO LECTURA: no cambia nada). Pegar completo en el SQL Editor de Supabase y tocar Run.
-- Archivo generado por supabase/generar_revision.py: no editar a mano. Cubre de la {migs[0][:4]} a la {migs[-1][:4]} ({len(piezas)} piezas).
with esperado as (
  select split_part(l, '|', 1) as mig, split_part(l, '|', 2) as tipo, split_part(l, '|', 3) as clave, split_part(l, '|', 4) as huella
  from regexp_split_to_table($pz${chr(10).join('|'.join(p) for p in piezas)}$pz$, '\\s*\\n') l
), vivo as (
{FOTO}
), cmp as (
  select e.*, v.clave is null as falta, v.clave is not null and v.huella <> e.huella as distinta
  from esperado e left join vivo v on v.tipo = e.tipo and v.clave = e.clave
), por as (
  select mig, count(*) as total, count(*) filter (where falta or distinta) as mal,
    string_agg(tipo || ' ' || clave || case when falta then ' (falta)' else ' (distinta)' end, '; ' order by tipo, clave) filter (where falta or distinta) as cuales
  from cmp group by mig
), datos(mig, n, texto) as (values
  {datos}
), res as (
  select left(m, 4) as num, substr(m, 6) as nombre,
    case when p.mig is null and d.mig is null then 'CUBIERTA' when p.mal = p.total then 'NO' when p.mal > 0 then 'INCOMPLETA' when d.n = 0 then 'SIN DATOS' else 'SI' end as estado,
    concat_ws('. ', case when p.mig is null and d.mig is null then 'Una posterior reemplazó todo lo suyo' when p.mal > 0 then p.mal || ' de ' || p.total || ' piezas mal: ' || left(p.cuales, 900)
      when p.total > 0 then p.total || ' piezas bien' end, d.n || ' ' || d.texto) as detalle
  from unnest(string_to_array('{",".join(migs)}', ',')) m left join por p on p.mig = left(m, 4) left join datos d on d.mig = left(m, 4)
), extra as (
  -- De una tabla ajena se nombra solo la tabla (no sus columnas), y se avisa si cualquiera podría leerla desde fuera.
  select count(*) as n, count(*) filter (where abierta) as abiertas, left(string_agg(tipo || ' ' || clave || case when abierta then ' (SIN PROTEGER)' else '' end, '; ' order by abierta desc, tipo, clave), 900) as cuales
  from (select v.tipo, v.clave, coalesce(v.tipo = 'tabla' and not c.relrowsecurity and (has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select')), false) as abierta
    from vivo v left join pg_class c on v.tipo = 'tabla' and c.relnamespace = 'public'::regnamespace and c.relname = v.clave
    where v.tipo <> 'permiso' and not exists (select 1 from esperado e where e.tipo = v.tipo and e.clave = v.clave)
      and not (v.tipo in ('columna', 'regla') and not exists (select 1 from esperado e where e.tipo = 'tabla' and e.clave = split_part(v.clave, '.', 1)))) z
)
select migracion, estado, detalle from (
  select 0 as o, 'RESUMEN' as migracion, case when count(*) filter (where estado in ('NO', 'INCOMPLETA')) = 0 then 'TODO BIEN' else 'REVISAR' end as estado,
    count(*) filter (where estado not in ('NO', 'INCOMPLETA')) || ' de ' || count(*) || ' bien' || coalesce('. Por mirar: ' || string_agg(num || ' ' || estado, ', ' order by num) filter (where estado in ('NO', 'INCOMPLETA')), '') as detalle from res
  union all select 1, 'Cosas en la base que no vienen de las migraciones', case when n = 0 then 'NINGUNA' when abiertas > 0 then 'PROTEGER' else n::text end, coalesce(cuales, '') from extra
  union all select case when estado in ('SI', 'CUBIERTA') then 3 else 2 end, num || ' ' || nombre, estado, detalle from res
) t order by o, migracion;
"""
    open(R + "/revisar_migraciones.sql", "w").write(sql); print(f"{len(migs)} migraciones, {len(piezas)} piezas, {len(sql)//1024} KB")
main()
