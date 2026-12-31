  select tipo, clave, substr(md5(regexp_replace(def, '\s+', '', 'g')), 1, 8) as huella from (
    select 'tabla' as tipo, c.relname::text as clave, 'rls=' || c.relrowsecurity as def from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    union all select 'columna', c.relname || '.' || a.attname, concat_ws(' ', format_type(a.atttypid, a.atttypmod), a.attnotnull, pg_get_expr(d.adbin, d.adrelid))
      from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
    union all select 'función', p.proname || '(' || replace(oidvectortypes(p.proargtypes), ' ', '') || ')', concat_ws(' ', pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile, p.proconfig::text, p.prosrc)
      from pg_proc p where p.pronamespace = 'public'::regnamespace and not exists (select 1 from pg_depend x where x.objid = p.oid and x.deptype = 'e')
    union all select 'regla', c.relname || '.' || k.conname, pg_get_constraintdef(k.oid) from pg_constraint k join pg_class c on c.oid = k.conrelid
      where c.relnamespace = 'public'::regnamespace and k.contype in ('c', 'f', 'p', 'u', 'x')
    union all select 'índice', i.relname::text, pg_get_indexdef(i.oid) from pg_index x join pg_class i on i.oid = x.indexrelid
      where i.relnamespace = 'public'::regnamespace and not exists (select 1 from pg_constraint k where k.conindid = i.oid and k.contype in ('p', 'u', 'x'))
    union all select 'disparador', c.relname || '.' || t.tgname, pg_get_triggerdef(t.oid) || t.tgenabled::text from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_proc p on p.oid = t.tgfoid
      where not t.tgisinternal and p.pronamespace = 'public'::regnamespace
    union all select 'política', tablename || '.' || policyname, concat_ws(' ', cmd, permissive, roles::text, 'using', qual, 'check', with_check) from pg_policies where schemaname in ('public', 'storage')
    union all select 'bucket', id, concat_ws(' ', public, file_size_limit, allowed_mime_types::text) from storage.buckets
    union all select 'tiempo real', tablename::text, '' from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'
    union all select 'permiso', r.rolname || ' sin acceso a ' || p.proname || '(' || replace(oidvectortypes(p.proargtypes), ' ', '') || ')', '' from pg_proc p join pg_roles r on r.rolname in ('anon', 'authenticated')
      where p.pronamespace = 'public'::regnamespace and not has_function_privilege(r.oid, p.oid, 'execute')
    union all select 'permiso', r.rolname || ' no puede ' || v.t || ' en ' || c.relname, '' from pg_class c join pg_roles r on r.rolname in ('anon', 'authenticated') cross join (values ('select', 'leer'), ('insert', 'crear'), ('update', 'cambiar'), ('delete', 'borrar')) v(v, t)
      where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not has_table_privilege(r.oid, c.oid, v.v)
  ) piezas
