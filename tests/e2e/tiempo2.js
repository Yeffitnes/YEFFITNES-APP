// 24-dic: casos del cronómetro, el descanso y el editor que tiempo.js no cubría (revisión del 24-dic). Base recién creada (run.sh setup).
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync("runuser -u postgres -- psql -d e2e -At", { input: q, cwd: "/tmp" }).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
const eq = (a, b, m) => { if (a !== b) throw new Error(`${m}: "${a}" (esperaba "${b}")`); return a; };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`), T = `(now() at time zone 'America/Bogota')::date`;
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and d.weekday=extract(isodow from ${T})::int order by d.week limit 1`);
  const [i1, i2] = sql(`select id from plan_items where plan_day_id='${day}' order by position`).split("\n");
  const log = `(select id from workout_logs where client_id='${CA}' and log_date=${T})`;
  const reset = () => sql(`delete from workout_logs where client_id='${CA}' and log_date=${T}`);
  const sets = (i = i1) => sql(`select string_agg(set_number||':'||coalesce(seconds::text,'-')||'/'||coalesce(reps::text,'-'),' ' order by set_number) from set_logs where plan_item_id='${i}' and workout_log_id in ${log}`);
  const put = (n, secs, reps, i = i1) => sql(`insert into workout_logs(workspace_id,client_id,log_date,plan_day_id) select workspace_id,id,${T},'${day}' from clients where id='${CA}' on conflict do nothing; insert into set_logs(workspace_id,client_id,workout_log_id,plan_item_id,exercise_name,set_number,kind,seconds,reps) select workspace_id,client_id,id,'${i}','Ejercicio de prueba',${n},'work',${secs},${reps} from workout_logs where id in ${log}`);
  const timed = (secs, n, rest) => sql(`update plan_items set work_seconds=${secs},reps='${secs} s',sets=${n},rest_seconds=${rest},target_weight=null where id='${i1}'`);
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  const open = async (k = 0) => { await c.goto(U + "/inicio", { waitUntil: "networkidle" }); await c.waitForTimeout(1200); const g = c.getByRole("button", { name: "Entendido" }); if (await g.count()) await g.first().click(); await c.locator("#rutina .ex-row").nth(k).click(); await c.waitForTimeout(300); };
  const fx = c.locator(".fx"), phase = (p, t = 9000) => c.waitForFunction((x) => document.querySelector(".fx")?.classList.contains(x), "fx-" + p, { timeout: t });
  const btn = (name) => c.getByRole("button", { name, exact: true });
  const go = async () => { await c.getByRole("button", { name: /Iniciar cronómetro/ }).click(); await fx.waitFor(); await btn("Empezar ya").click(); await phase("work"); };

  await step("El cronómetro se salta una serie ya guardada (1 → 3) y no la cambia", async () => {
    reset(); timed(5, 3, 1); put(2, 3, "null"); await open(); await go(); await phase("rest");
    if (!/serie 3 de 3/i.test(await fx.locator(".fx-cap").innerText())) throw new Error(await fx.locator(".fx-cap").innerText());
    await phase("prep"); await btn("Empezar ya").click(); await phase("end"); await fx.waitFor({ state: "detached", timeout: 5000 });
    return eq(sets(), "1:5/- 2:3/- 3:5/-", "series");
  });
  await step("−10 s casi al final guarda lo entrenado", async () => {
    reset(); timed(16, 1, 0); await open(); await go(); await c.waitForTimeout(11000); await c.getByRole("button", { name: "Quitar 10 segundos" }).click(); await phase("end"); await c.waitForTimeout(500);
    const n = Number(sets().match(/^1:(\d+)\//)[1]); if (n < 11 || n > 14) throw new Error(`guardó ${n} s`); return `${n} s`;
  });
  await step("En pausa, 'Empezar ya' y 'Saltar' siguen de una vez", async () => {
    reset(); timed(5, 2, 30); await open(); await c.getByRole("button", { name: /Iniciar cronómetro/ }).click(); await fx.waitFor();
    await btn("Pausar").click(); await btn("Empezar ya").click(); await phase("work", 2000); await phase("rest"); await btn("Pausar").click(); await btn("Saltar").click(); await phase("prep", 2000);
    await btn("Salir del cronómetro").click(); await fx.waitFor({ state: "detached" });
  });
  await step("Salir a mitad de serie: pregunta, 'Seguir' sigue, 'Guardar y salir' guarda, 'Salir sin guardar' no", async () => {
    reset(); timed(60, 1, 0); await open(); await go(); await c.waitForTimeout(3600); await btn("Salir del cronómetro").click(); await c.locator(".fx-ask").waitFor(); await c.screenshot({ path: `${S}/tiempo_salir.png` });
    const t = await fx.locator(".fx-num").innerText(); await c.waitForTimeout(1500); eq(await fx.locator(".fx-num").innerText(), t, "no se pausó");
    await btn("Seguir con la serie").click(); await c.waitForTimeout(1500); if ((await fx.locator(".fx-num").innerText()) === t) throw new Error("no siguió");
    await c.setViewportSize({ width: 740, height: 340 }); await c.keyboard.press("Escape"); await c.locator(".fx-ask").waitFor();
    const fit = await c.locator(".fx-ask").evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; }); await c.screenshot({ path: `${S}/tiempo_salir_h.png` }); await c.setViewportSize({ width: 390, height: 844 }); if (!fit) throw new Error("no cabe acostado");
    await btn("Guardar y salir").click(); await fx.waitFor({ state: "detached" }); await c.waitForTimeout(700); const n = Number(sets().match(/^1:(\d+)\//)[1]); if (n < 4 || n > 8) throw new Error(`guardó ${n}`);
    reset(); await open(); await go(); await c.waitForTimeout(3600); await btn("Salir del cronómetro").click(); await btn("Salir sin guardar").click(); await c.waitForTimeout(600); eq(sets(), "", "guardó sin pedirlo"); return `${n} s`;
  });
  await step("'¡Listo!' del descanso se cierra solo; el siguiente descanso no sale ya terminado", async () => {
    reset(); sql(`update plan_items set rest_seconds=2 where id='${i2}'`); await open(1); const d = c.locator(".rdock");
    for (const n of [1, 2]) { await c.getByLabel(`Repeticiones serie ${n}`).first().fill("12"); if (n === 2) sql("select 1"); await c.getByRole("button", { name: `Guardar serie ${n}` }).first().click(); await d.waitFor(); if (await d.evaluate((e) => e.classList.contains("done"))) throw new Error("salió terminado"); await d.waitFor({ state: "detached", timeout: 8000 }); }
  });
  await step("Series hechas de un modo y el ejercicio pasado al otro: se ve lo que hizo y se puede deshacer", async () => {
    reset(); put(1, "null", 12); await open(); const r = (await c.locator(".tset-row").first().innerText()).replace(/\s+/g, " "); if (!/12 reps/.test(r)) throw new Error(r);
    reset(); sql(`update plan_items set work_seconds=null,reps='10-12' where id='${i1}'`); put(1, 45, "null"); await open(); const q = (await c.locator(".tset-row").first().innerText()).replace(/\s+/g, " "); if (!/45 s/.test(q)) throw new Error(q);
    await btn("Deshacer serie 1").first().click(); await c.waitForTimeout(700); eq(sets(), "", "no se deshizo"); return `${r} | ${q}`;
  });

  await step("Un solo camino: sin 'Iniciar' por serie ni chulo a mano; la serie se marca sola", async () => {
    reset(); timed(5, 3, 1); await open(); const p = c.locator(".tset").first();
    eq(await p.getByRole("button").count(), 1, "botones"); await p.screenshot({ path: `${S}/tiempo_filas.png` });
    await go(); await phase("rest"); await btn("Salir del cronómetro").click(); await fx.waitFor({ state: "detached" }); eq(await p.locator(".tset-row.on").count(), 1, "series marcadas");
    await p.getByRole("button", { name: /Seguir con la serie 2/ }).waitFor(); await p.screenshot({ path: `${S}/tiempo_filas2.png` });
  });
  await step("El anillo avanza sin saltos y el final se ve bien (chulo centrado, botón a todo el ancho)", async () => {
    reset(); timed(5, 2, 1); await open(); await go(); await c.waitForTimeout(600);
    const n = await c.evaluate(async () => { const v = new Set(), r = document.querySelector(".fx-ring"); for (let i = 0; i < 20; i++) { v.add(r.style.strokeDashoffset); await new Promise((k) => setTimeout(k, 40)); } return v.size; });
    if (n < 12) throw new Error(`solo ${n} posiciones en 0,8 s`); await c.screenshot({ path: `${S}/crono_work.png` });
    await phase("rest"); await phase("prep"); await btn("Empezar ya").click(); await phase("end"); await c.waitForTimeout(1300); await c.screenshot({ path: `${S}/crono_fin.png` });
    const m = await c.evaluate(() => { const q = (s) => document.querySelector(s).getBoundingClientRect(), a = q(".fx-clock"), k = q(".fx-check"), d = q(".fx-done"), x = q(".fx-acts .fx-btn"); return { dx: Math.abs(a.left + a.width / 2 - k.left - k.width / 2), over: k.bottom > d.top + 2, w: x.width / innerWidth }; });
    if (m.dx > 2 || m.over || m.w < 0.8) throw new Error(JSON.stringify(m));
    const t = await fx.innerText(); if (!/10 s de trabajo/.test(t) || !/2 series completas/.test(t)) throw new Error(t); await fx.waitFor({ state: "detached", timeout: 6000 }); return `${n} posiciones en 0,8 s`;
  });

  reset(); put(1, 1200, "null"); sql(`update workout_logs set completed_at=now(),effort=6 where id in ${log}; update plan_items set reps='10-12',target_weight=40,work_seconds=null where id='${i2}'`);
  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs);
  await step("Revisar: una serie de 1200 s sale como '20 min'", async () => { await j.goto(U + "/coach/revisar", { waitUntil: "networkidle" }); await j.getByText("Ejercicio de prueba").first().waitFor(); const t = await j.locator("body").innerText(); if (!t.includes("20 min") || t.includes("1200 s")) throw new Error("sigue en segundos"); });
  await step("Ficha: Tiempo y volver a Repeticiones (también tras recargar) devuelve reps y peso", async () => {
    const it = j.locator(".tp-dayc .tp-item").nth(1), q = () => sql(`select reps||' @'||coalesce(target_weight::text,'-')||' '||coalesce(work_seconds::text,'-') from plan_items where id='${i2}'`), url = `${U}/coach/clientes/${CA}?tab=Entrenamiento`;
    await j.goto(url, { waitUntil: "networkidle" }); await it.getByRole("radio", { name: /Tiempo/ }).click(); await j.waitForTimeout(900); eq(q(), "30 s @- 30", "a tiempo");
    await j.goto(url, { waitUntil: "networkidle" }); await it.getByRole("radio", { name: "Repeticiones" }).click(); await j.waitForTimeout(900);
    eq(await it.getByLabel(/^Peso objetivo/).inputValue(), "40", "casilla del peso"); return eq(q(), "10-12 @40.00 -", "de vuelta");
  });
  await step("Editor: al mover filas la unidad acompaña al tiempo; el cambio de modo recuerda; una fila incompleta no une otra pareja", async () => {
    const ex = sql(`select name from exercises where active and sugg_seconds is null order by name limit 3`).split("\n"), row = (k) => j.locator(".rf-item").nth(k), rd = async (k) => `${await row(k).locator(".dur input").inputValue()} ${(await row(k).locator(".dur-unit").innerText()).trim()}`;
    sql(`delete from routine_templates where name='Editor 24-dic'`);
    await j.goto(U + "/coach/catalogo/rutinas", { waitUntil: "networkidle" }); await j.getByRole("button", { name: "Nueva rutina" }).first().click(); await j.getByLabel("Nombre", { exact: true }).fill("Editor 24-dic");
    await j.getByLabel("Ejercicio 1", { exact: true }).selectOption({ label: ex[0] }); await j.getByRole("button", { name: "+ Agregar ejercicio" }).click(); await j.getByLabel("Ejercicio 2", { exact: true }).selectOption({ label: ex[1] });
    await j.getByLabel("Repeticiones del ejercicio 1").fill("8-10"); await row(0).getByRole("radio", { name: /Tiempo/ }).click(); await row(0).getByRole("radio", { name: "Repeticiones" }).click(); eq(await j.getByLabel("Repeticiones del ejercicio 1").inputValue(), "8-10", "reps recordadas");
    for (const k of [0, 1]) await row(k).getByRole("radio", { name: /Tiempo/ }).click();
    await row(1).getByRole("button", { name: /Cambiar a minutos/ }).click(); await row(1).locator(".dur input").fill("30"); await j.getByLabel("Subir el ejercicio 2").click(); await j.waitForTimeout(300);
    const u = eq(`${await rd(0)} | ${await rd(1)}`, "30 min | 30 s", "unidades");
    for (let k = 0; k < 2; k++) await j.getByRole("button", { name: "+ Agregar ejercicio" }).click(); await j.getByLabel("Ejercicio 4", { exact: true }).selectOption({ label: ex[2] });
    await j.getByRole("button", { name: "Unir el ejercicio 2 con el 3 en biserie" }).click(); await j.getByRole("button", { name: "Guardar", exact: true }).click(); await j.locator(".modal-box").waitFor({ state: "detached", timeout: 6000 });
    eq(sql(`select string_agg(superset_next::text||'/'||coalesce(work_seconds::text,'-'),',' order by position) from template_items where template_id=(select id from routine_templates where name='Editor 24-dic')`), "false/1800,false/30,false/-", "rutina"); return u;
  });
  await step("Mi plan: un nombre de día largo se ve completo sin agrandar mucho la zona del vídeo", async () => {
    const old = sql(`select name from plan_days where id='${day}'`), v = c.locator(".rv-day"); let out = "";
    for (const nm of ["Poder silencioso", "Tren superior con énfasis en espalda y hombro posterior"]) {
      sql(`update plan_days set name='${nm}' where id='${day}'`); await c.goto(U + "/inicio/plan", { waitUntil: "networkidle" }); await v.waitFor(); await c.waitForTimeout(900);
      const m = await v.evaluate((e) => ({ h: e.getBoundingClientRect().height, cut: e.scrollHeight > e.clientHeight + 1 && [...e.querySelectorAll(".rvd-main,.rvd-name,.rvd-foot")].some((x) => x.getBoundingClientRect().bottom > e.getBoundingClientRect().bottom + 1) }));
      await v.evaluate((e) => e.scrollIntoView({ block: "center" })); await v.screenshot({ path: `${S}/miplan_nombre_${nm.length}.png` }); if (m.cut || m.h > 215) throw new Error(`${nm}: ${JSON.stringify(m)}`); out += `${Math.round(m.h)}px `;
    }
    sql(`update plan_days set name='${old}' where id='${day}'`); return out;
  });
  await step("Resumen semanal: 'Tiempo entrenado' (cliente en Progreso)", async () => {
    await c.goto(U + "/inicio/progreso", { waitUntil: "networkidle" }); await c.waitForTimeout(1200); const t = c.locator(".wk-tile", { hasText: "Tiempo entrenado" }); await t.waitFor({ timeout: 5000 });
    const x = (await t.innerText()).replace(/\n/g, " "); if (!/20 min/.test(x) || !/1 serie por tiempo/.test(x)) throw new Error(x); await c.locator(".wk-card").screenshot({ path: `${S}/resumen_tiempo.png` }); return x;
  });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
