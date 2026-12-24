// 24-dic (noche): retomar el cronómetro si la app se cierra, avisos en series largas y resumen al terminar. Base recién creada (run.sh setup).
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync("runuser -u postgres -- psql -d e2e -At", { input: q, cwd: "/tmp" }).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 300)); } };
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m}: "${a}" (esperaba "${b}")`); return a; };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`), T = `(now() at time zone 'America/Bogota')::date`, today = sql(`select ${T}`);
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and d.weekday=extract(isodow from ${T})::int order by d.week limit 1`);
  const [i1, i2] = sql(`select id from plan_items where plan_day_id='${day}' order by position`).split("\n"), n2 = sql(`select e.name from plan_items i join exercises e on e.id=i.exercise_id where i.id='${i2}'`);
  const reset = () => sql(`delete from workout_logs where client_id='${CA}' and log_date=${T}`);
  const sets = () => sql(`select string_agg(set_number||':'||coalesce(seconds::text,'-'),' ' order by set_number) from set_logs where plan_item_id='${i1}' and workout_log_id in (select id from workout_logs where client_id='${CA}' and log_date=${T})`);
  const timed = (secs, n = 2) => sql(`update plan_items set work_seconds=${secs},reps='x',sets=${n},rest_seconds=2,superset_next=false,target_weight=null where id='${i1}'`);
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  const load = async () => { await c.goto(U + "/inicio", { waitUntil: "networkidle" }); await c.waitForTimeout(900); }, guide = async () => { const g = c.getByRole("button", { name: "Entendido" }); if (await g.count()) await g.first().click(); };
  const fx = c.locator(".fx"), btn = (name) => c.getByRole("button", { name, exact: true }), phase = (p, t = 9000) => c.waitForFunction((x) => document.querySelector(".fx")?.classList.contains(x), "fx-" + p, { timeout: t });
  const num = async () => { const t = await fx.locator(".fx-num").innerText(); return t.split(":").reduce((a, x) => a * 60 + Number(x), 0); };
  // Deja anotado un cronómetro como si la app se hubiera cerrado hace "gap" s, cuando a la serie le faltaban "left" s.
  const seed = async (o) => { await c.goto(U + "/inicio/progreso", { waitUntil: "networkidle" }); await c.evaluate(({ o, k, i, d }) => { const at = Date.now() - o.gap * 1000; localStorage.setItem(k, JSON.stringify({ date: o.date ?? d, itemId: i, at, st: { phase: o.phase ?? "work", set: o.set ?? 1, end: at + o.left * 1000, total: o.total, pausedLeft: o.paused ? o.left * 1000 : null } })); }, { o, k: `yf.timer.${CA}`, i: i1, d: today }); await load(); };
  const none = async (m) => { if (await fx.count()) throw new Error(`${m}: abrió el cronómetro`); };
  const saved = () => c.evaluate((k) => localStorage.getItem(k), `yf.timer.${CA}`);

  await step("Recargar a mitad de una serie: vuelve al mismo reloj, sin preguntar", async () => {
    reset(); timed(60); await load(); await guide(); await c.locator("#rutina .ex-row").first().click(); await c.getByRole("button", { name: /Iniciar cronómetro/ }).click(); await btn("Empezar ya").click(); await phase("work"); await c.waitForTimeout(3000);
    const a = await num(), t0 = Date.now(); await c.reload({ waitUntil: "networkidle" }); await phase("work"); await c.waitForTimeout(400); const z = await num(), gone = (Date.now() - t0) / 1000;
    if (Math.abs(a - z - gone) > 2) throw new Error(`${a} → ${z} en ${gone.toFixed(1)} s`); await btn("Terminar").click(); await phase("rest"); await c.waitForTimeout(600); if (!/^1:\d+$/.test(sets())) throw new Error(sets()); return `${a} → ${z} s`;
  });
  await step("Salir del cronómetro borra lo anotado: al recargar no vuelve a abrir", async () => { await btn("Salir del cronómetro").click(); await fx.waitFor({ state: "detached" }); await c.waitForTimeout(2300); eq(await saved(), null, "anotado"); await load(); await none("al recargar"); });
  await step("Cerrada 10 min: pregunta; 'No, retomar desde' sigue desde donde iba, en pausa", async () => {
    reset(); timed(1800); await seed({ gap: 600, left: 1050, total: 1800 }); await c.locator(".fx-resume").waitFor(); await c.screenshot({ path: `${S}/retomar.png` });
    const t = (await c.locator(".fx-resume").innerText()).replace(/\s+/g, " "); if (!/12:30/.test(t) || !/ya voy en 22:3\d/.test(t)) throw new Error(t);
    await c.getByRole("button", { name: "No, retomar desde 12:30" }).click(); await phase("work"); eq(await num(), 1050, "falta"); await btn("Seguir").click(); await c.waitForTimeout(1500); const n = await num(); if (n > 1049 || n < 1046) throw new Error(`no siguió: ${n}`);
  });
  await step("Cerrada 10 min y siguió entrenando: el reloj cuenta ese tiempo", async () => { await seed({ gap: 600, left: 1050, total: 1800 }); await c.getByRole("button", { name: /Sí, ya voy en/ }).click(); await phase("work"); const n = await num(); if (n > 450 || n < 435) throw new Error(`falta ${n}`); return `faltan ${n} s`; });
  await step("El tiempo terminó con la app cerrada: 'Sí, completé la serie' la guarda entera", async () => { reset(); await seed({ gap: 900, left: 300, total: 1800 }); await c.getByRole("button", { name: "Sí, completé la serie" }).click(); await phase("rest"); await c.waitForTimeout(500); eq(sets(), "1:1800", "serie"); await btn("Salir del cronómetro").click(); });
  await step("Descartar no guarda y no vuelve a preguntar", async () => { reset(); await seed({ gap: 900, left: 300, total: 1800 }); await btn("Descartar esta serie").click(); await c.waitForTimeout(400); eq(sets(), "", "serie"); await load(); await none("tras descartar"); });
  await step("No retoma: otro día, descanso viejo, serie ya guardada o entrenamiento terminado; en pausa sí", async () => {
    await seed({ gap: 900, left: 300, total: 1800, date: "2020-01-01" }); await none("otro día"); await seed({ gap: 900, left: 20, total: 60, phase: "rest" }); await none("descanso viejo");
    await seed({ gap: 900, left: 700, total: 1800, paused: true }); await phase("work"); eq(await fx.locator(".fx-label").innerText().then((x) => x.toLowerCase()), "en pausa", "estado"); eq(await num(), 700, "falta"); await btn("Salir del cronómetro").click(); await btn("Guardar y salir").click(); await c.waitForTimeout(700); eq(sets(), "1:1100", "guardó lo que llevaba");
    await seed({ gap: 5, left: 700, total: 1800 }); await none("ya guardada"); sql(`update workout_logs set completed_at=now(),effort=5 where client_id='${CA}' and log_date=${T}`); await seed({ gap: 5, left: 700, total: 1800, set: 2 }); await none("terminado");
  });
  await step("Avisos: a la mitad y cuando falta 1 minuto; una serie corta no avisa", async () => {
    reset(); timed(180); await seed({ gap: 1, left: 96, total: 180 }); await phase("work"); const al = fx.locator(".fx-label.alert");
    await al.waitFor({ timeout: 9000 }); if (!/mitad/i.test(await al.innerText())) throw new Error(await al.innerText()); await c.screenshot({ path: `${S}/aviso_mitad.png` });
    await al.waitFor({ state: "detached", timeout: 7000 }); await btn("Salir del cronómetro").click(); await btn("Salir sin guardar").click();
    await seed({ gap: 1, left: 66, total: 180 }); await al.waitFor({ timeout: 9000 }); if (!/1 minuto/i.test(await al.innerText())) throw new Error(await al.innerText()); await btn("Salir del cronómetro").click(); await btn("Salir sin guardar").click();
    timed(60); await seed({ gap: 1, left: 34, total: 60 }); await c.waitForTimeout(5000); if (await al.count()) throw new Error("avisó en una serie de 60 s"); await btn("Salir del cronómetro").click(); await btn("Salir sin guardar").click();
  });
  await step("Resumen al terminar: duración, series, peso movido, tiempo y récord; 'Listo' y 'Ver resumen'", async () => {
    reset(); timed(5, 1); sql(`update plan_items set sets=2,reps='10',target_weight=null,rest_seconds=0 where id='${i2}'; delete from workout_logs where client_id='${CA}' and plan_day_id='${day}';
      with w as (insert into workout_logs(workspace_id,client_id,log_date,plan_day_id,effort,completed_at) select workspace_id,id,${T}-7,'${day}',6,now()-interval '7 days' from clients where id='${CA}' returning id,workspace_id,client_id) insert into set_logs(workspace_id,client_id,workout_log_id,plan_item_id,exercise_name,set_number,kind,reps,weight) select workspace_id,client_id,id,'${i2}','${n2}',1,'work',10,20 from w`);
    await load(); await c.locator("#rutina .ex-row").first().click(); await c.getByRole("button", { name: /Iniciar cronómetro/ }).click(); await btn("Empezar ya").click(); await phase("end"); await btn("Seguir con la rutina").click();
    for (const n of [1, 2]) { await c.getByLabel(`Repeticiones serie ${n}`).first().fill("10"); await c.getByLabel(`Peso serie ${n} en kilos`).first().fill("22.5"); await c.getByRole("button", { name: `Guardar serie ${n}` }).first().click(); await c.waitForTimeout(700); }
    await c.evaluate((k) => { const w = JSON.parse(localStorage.getItem(k)); w.start = Date.now() - 48 * 60000; localStorage.setItem(k, JSON.stringify(w)); }, `yf.wk.${CA}`);
    await btn("Esfuerzo 8").click(); await btn("Terminar entrenamiento").click(); const r = c.locator(".rcp"); await r.waitFor({ timeout: 6000 }); await c.waitForTimeout(1500); await c.screenshot({ path: `${S}/cierre.png` });
    const t = (await r.innerText()).replace(/\s+/g, " "); for (const x of [/48 min/, /Series 3/, /2 de 2 ejercicios/, /450 kg/, /la última vez: 200 kg/, /5 s en ejercicios por tiempo/, /Récord nuevo/i, /22,5 kg/, /antes 20 kg/, /Esfuerzo 8\/10/]) if (!x.test(t)) throw new Error(`${x} no está en: ${t}`);
    await c.setViewportSize({ width: 740, height: 340 }); await c.waitForTimeout(300); await c.screenshot({ path: `${S}/cierre_h.png` }); const o = await c.evaluate(() => document.querySelector(".rcp").scrollWidth - innerWidth); await c.setViewportSize({ width: 390, height: 844 }); if (o > 1) throw new Error(`desborda ${o}px`);
    await r.getByRole("button", { name: "Listo" }).click(); await r.waitFor({ state: "detached" }); await c.locator(".fold-card").waitFor(); await btn("Ver resumen").click(); await r.waitFor(); if (!/48 min/.test(await r.innerText())) throw new Error("perdió la duración"); return t.slice(0, 120);
  });
  await step("Sin duración creíble no la inventa", async () => { await c.evaluate((k) => localStorage.removeItem(k), `yf.wk.${CA}`); await load(); await c.getByRole("tab", { name: /Entrenamiento/ }).click(); await btn("Ver resumen").click(); const t = await c.locator(".rcp").innerText(); if (/Duración/i.test(t)) throw new Error("salió la duración"); });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
