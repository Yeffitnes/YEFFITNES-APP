// 24-dic: (1) Yeff agrega y quita un ejercicio en un día del plan de UN cliente, sin tocar la rutina del catálogo, y el cliente lo
// ve en Hoy. (2) Editor de rutina en celular: el tiempo tiene espacio y subir/bajar/quitar van arriba.
// Base recién creada (run.sh setup).
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync(`runuser -u postgres -- psql -d e2e -At -c "${q.replace(/"/g, '\\"')}"`).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and d.weekday=extract(isodow from (now() at time zone 'America/Bogota'))::int order by d.week limit 1`);
  const tpl = sql(`select source_template_id from plan_days where id='${day}'`), tplN = sql(`select count(*) from template_items where template_id='${tpl}'`);
  const n0 = Number(sql(`select count(*) from plan_items where plan_day_id='${day}'`));
  const extra = sql(`select name from exercises where active and id not in (select exercise_id from plan_items where plan_day_id='${day}') order by name limit 1`);
  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs);

  await step("Ficha: '+ Agregar ejercicio a este día' lo agrega solo para la clienta", async () => {
    await j.goto(`${U}/coach/clientes/${CA}?tab=Entrenamiento`, { waitUntil: "networkidle" }); await j.waitForTimeout(1200);
    const dc = j.locator(".tp-dayc").first();
    await dc.getByRole("button", { name: "+ Agregar ejercicio a este día" }).click();
    await dc.getByLabel("Ejercicio para agregar a este día").selectOption({ label: extra });
    await dc.locator(".tp-add").screenshot({ path: `${S}/dia_agregar.png` });
    await dc.getByRole("button", { name: "Agregar", exact: true }).click();
    await dc.locator(".tp-item", { hasText: extra }).waitFor({ timeout: 5000 });
    const n1 = Number(sql(`select count(*) from plan_items where plan_day_id='${day}'`)); if (n1 !== n0 + 1) throw new Error(`quedaron ${n1}, antes ${n0}`);
    const last = sql(`select e.name from plan_items i join exercises e on e.id=i.exercise_id where i.plan_day_id='${day}' order by i.position desc limit 1`); if (last !== extra) throw new Error(`el último es ${last}`);
    if (sql(`select count(*) from template_items where template_id='${tpl}'`) !== tplN) throw new Error("cambió la rutina del catálogo");
    return `${n0} → ${n1}`;
  });

  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  await step("La clienta ve el ejercicio nuevo en Hoy", async () => {
    await c.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await c.waitForTimeout(900);
    await c.locator("#rutina .ex-row", { hasText: extra }).first().waitFor({ timeout: 5000 });
  });

  await step("Ficha: × pregunta y 'Sí, quitar' lo quita (el resto queda igual)", async () => {
    const it = j.locator(".tp-dayc").first().locator(".tp-item", { hasText: extra });
    await it.getByRole("button", { name: `Quitar ${extra} de este día` }).click();
    await it.screenshot({ path: `${S}/dia_quitar.png` });
    await it.getByRole("button", { name: "Sí, quitar" }).click(); await it.waitFor({ state: "detached", timeout: 5000 });
    const n2 = Number(sql(`select count(*) from plan_items where plan_day_id='${day}'`)); if (n2 !== n0) throw new Error(`quedaron ${n2}`); return `${n2}`;
  });

  await step("Editor de rutina (celular): el tiempo tiene espacio y subir/bajar/quitar van arriba", async () => {
    await j.goto(`${U}/coach/catalogo/rutinas`, { waitUntil: "networkidle" }); await j.waitForTimeout(800);
    await j.getByRole("button", { name: "Nueva rutina" }).first().click(); const m = j.locator(".modal-box"); await m.waitFor();
    await m.getByLabel("Ejercicio 1", { exact: true }).selectOption({ index: 1 });
    await m.getByRole("radio", { name: /Tiempo/ }).first().click();
    const w = await m.getByLabel("Tiempo por serie del ejercicio 1", { exact: true }).evaluate((e) => e.getBoundingClientRect().width);
    if (w < 70) throw new Error(`campo de tiempo de ${Math.round(w)}px`);
    if (!(await m.locator(".rf-top .rf-tools").count())) throw new Error("subir/bajar/quitar no están arriba");
    await m.locator(".rf-item").first().screenshot({ path: `${S}/editor_fila_celular.png` });
    await m.getByRole("button", { name: "Cancelar" }).click(); return `${Math.round(w)}px`;
  });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
