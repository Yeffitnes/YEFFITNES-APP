// 18-dic: biseries (0067). Jeff une dos ejercicios en una rutina y en el día de un cliente; el cliente los ve juntos con su
// explicación y la app alterna: serie de A → se abre B sin descanso → serie de B → descanso de la ronda y vuelve a A.
// Base recién creada (run.sh setup); necesita la 0067.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync(`runuser -u postgres -- psql -d e2e -At -c "${q.replace(/"/g, '\\"')}"`).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
const over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and d.weekday=extract(isodow from (now() at time zone 'America/Bogota'))::int and (select count(*) from plan_items i where i.plan_day_id=d.id)>=2 order by d.week limit 1`);
  // Para poder repetir la prueba sin rehacer la base: sin la rutina de prueba, sin biseries en el día y sin series de hoy.
  sql(`delete from routine_templates where name='Pecho y tríceps biserie'`); if (day) sql(`update plan_items set superset_next=false where plan_day_id='${day}'`);
  sql(`delete from workout_logs where client_id='${CA}' and log_date=(now() at time zone 'America/Bogota')::date`);
  const exs = sql(`select name from exercises where active order by name limit 2`).split("\n");
  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs);

  await step("Rutina nueva: 'Unir con el de abajo' arma la biserie y se guarda", async () => {
    await j.goto(`${U}/coach/catalogo/rutinas`, { waitUntil: "networkidle" }); await j.waitForTimeout(800);
    await j.getByRole("button", { name: "Nueva rutina" }).first().click(); await j.locator(".modal-box").waitFor();
    await j.getByLabel("Nombre", { exact: true }).fill("Pecho y tríceps biserie");
    await j.getByLabel("Ejercicio 1", { exact: true }).selectOption({ label: exs[0] });
    await j.getByRole("button", { name: "+ Agregar ejercicio" }).click();
    await j.getByLabel("Ejercicio 2", { exact: true }).selectOption({ label: exs[1] });
    await j.getByRole("button", { name: "Unir el ejercicio 1 con el 2 en biserie" }).click();
    const tag = await j.locator(".rf-ss-tag").innerText(); if (!/Biserie/i.test(tag)) throw new Error(`sin etiqueta: ${tag}`);
    if (!(await j.getByLabel(/Descanso del ejercicio 1: sin descanso/).isDisabled())) throw new Error("el descanso del primero sigue editable");
    await j.locator(".modal-box").screenshot({ path: `${S}/ss_editor.png` });
    const o = await over(j); if (o > 1) throw new Error(`desborda ${o}px`);
    await j.getByRole("button", { name: "Guardar", exact: true }).click(); await j.locator(".modal-box").waitFor({ state: "detached", timeout: 6000 });
    const f = sql(`select string_agg(ti.superset_next::text, ',' order by ti.position) from template_items ti join routine_templates r on r.id=ti.template_id where r.name='Pecho y tríceps biserie'`);
    if (f !== "true,false") throw new Error(`guardó ${f}`);
    await j.locator(".cat-row", { hasText: "Pecho y tríceps biserie" }).locator(".cat-row-head").click();
    await j.locator(".cat-row.open .bis-group").waitFor({ timeout: 3000 }); return f;
  });

  await step("Ficha del cliente: unir dos ejercicios del día de hoy solo para ella", async () => {
    if (!day) throw new Error("Camila no tiene rutina hoy con 2 ejercicios en la base de prueba");
    await j.goto(`${U}/coach/clientes/${CA}?tab=Entrenamiento`, { waitUntil: "networkidle" }); await j.waitForTimeout(1200);
    const btn = j.locator(".tp-dayc .rf-link").first(); await btn.waitFor({ timeout: 5000 }); await btn.click(); await j.waitForTimeout(1200);
    const f = sql(`select string_agg(superset_next::text, ',' order by position) from plan_items where plan_day_id='${day}'`);
    if (!f.startsWith("true,false")) throw new Error(`quedó ${f}`);
    await j.locator(".tp-dayc .bis-group").waitFor({ timeout: 3000 }); await j.locator(".tp-dayc").screenshot({ path: `${S}/ss_ficha.png` });
    const o = await over(j); if (o > 1) throw new Error(`desborda ${o}px`); return f;
  });

  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  const names = sql(`select e.name from plan_items i join exercises e on e.id=i.exercise_id where i.plan_day_id='${day}' order by i.position limit 2`).split("\n");
  await step("Cliente: la biserie sale junta, con letras y la explicación", async () => {
    await c.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await c.waitForTimeout(900);
    const g = c.getByRole("button", { name: "Entendido" }); if (await g.count()) await g.first().click();
    const box = c.locator("#rutina .bis-group").first(); await box.waitFor({ timeout: 5000 });
    const t = (await box.innerText()).replace(/\n/g, " ");
    if (!/BISERIE/i.test(t) || !/Haz 1 serie de A y B/.test(t) || !t.includes(names[0]) || !t.includes(names[1])) throw new Error(t.slice(0, 200));
    await box.screenshot({ path: `${S}/ss_cliente.png` });
    const o = await over(c); if (o > 1) throw new Error(`desborda ${o}px`); return t.slice(0, 110);
  });

  await step("Cliente: serie de A abre B sin descanso; serie de B da el descanso de la ronda y vuelve a A", async () => {
    const box = c.locator("#rutina .bis-group").first(), rowA = box.locator(".ex-row").nth(0), rowB = box.locator(".ex-row").nth(1);
    await rowA.click(); await c.locator(".ex-panel").first().waitFor();
    const save1 = async () => { await c.getByRole("spinbutton", { name: "Repeticiones serie 1" }).first().fill("15"); await c.getByRole("button", { name: "Guardar serie 1" }).first().click(); };
    await save1(); await c.waitForTimeout(900);
    if ((await rowB.getAttribute("aria-expanded")) !== "true") throw new Error("no abrió B");
    if (await c.locator(".rest-bar, .rdock").count()) throw new Error("dio descanso entre A y B");
    await save1(); await c.waitForSelector(".rest-bar, .rdock", { timeout: 3000 });
    const r = await c.locator(".rest-bar, .rdock").innerText(); if (!/ronda lista/i.test(r)) throw new Error(`descanso: ${r.slice(0, 80)}`);
    if ((await rowA.getAttribute("aria-expanded")) !== "true") throw new Error("no volvió a A");
    await c.screenshot({ path: `${S}/ss_ronda.png` });
    await c.locator(".rest-bar, .rdock").getByRole("button", { name: "Saltar" }).click().catch(() => {});
    return r.split("\n")[0];
  });

  await step("Mi plan: la biserie también sale junta", async () => {
    await c.goto(`${U}/inicio/plan`, { waitUntil: "networkidle" }); await c.waitForTimeout(900);
    await c.locator(".bis-group").first().waitFor({ timeout: 5000 });
  });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
