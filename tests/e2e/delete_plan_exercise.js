// 10-dic: borrar el plan de un cliente desde su ficha y eliminar un ejercicio (antes solo se archivaba), con un toque y una
// confirmación en el mismo lugar. Base recién creada (necesita la 0065).
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync(`runuser -u postgres -- psql -d e2e -At -c "${q.replace(/"/g, '\\"')}"`).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`), plan = sql(`select id from training_plans where client_id='${CA}' and status='active' limit 1`);
  const logs = sql(`select count(*) from workout_logs where client_id='${CA}'`);
  const p = await (await ctxFor(b, "jeff", true)).newPage(); watch(p, "jeff", errs);
  await step("Borrar plan: pide confirmar en el mismo lugar, Cancelar no borra", async () => {
    if (!plan) throw new Error("Camila no tiene plan en la base de prueba");
    await p.goto(`${U}/coach/clientes/${CA}?tab=Entrenamiento`, { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
    await p.getByRole("button", { name: "Borrar plan" }).click(); await p.locator(".del-ask").waitFor({ timeout: 4000 });
    const t = await p.locator(".del-ask").innerText(); if (!/historial de entrenos no se pierde/.test(t)) throw new Error(t);
    await p.screenshot({ path: `${S}/del_plan_confirm.png` });
    await p.getByRole("button", { name: "Cancelar" }).click();
    if (sql(`select count(*) from training_plans where id='${plan}'`) !== "1") throw new Error("Cancelar borró el plan");
  });
  await step("Borrar plan: Sí, eliminar lo borra, sale 'todavía no tiene plan' y el historial queda", async () => {
    await p.getByRole("button", { name: "Borrar plan" }).click(); await p.getByRole("button", { name: "Sí, eliminar" }).click();
    await p.getByText("todavía no tiene plan").waitFor({ timeout: 6000 });
    if (sql(`select count(*) from training_plans where id='${plan}'`) !== "0") throw new Error("no se borró");
    if (sql(`select count(*) from workout_logs where client_id='${CA}'`) !== logs) throw new Error("se perdió historial");
    await p.screenshot({ path: `${S}/del_plan_vacio.png` });
  });
  const ex = sql(`select e.id||'|'||e.name from exercises e where e.active and exists (select 1 from template_items ti where ti.exercise_id=e.id) order by e.name limit 1`).split("|");
  await step("Eliminar ejercicio: dice en cuántas rutinas está y lo borra de todo", async () => {
    await p.goto(`${U}/coach/catalogo/ejercicios`, { waitUntil: "networkidle" }); await p.waitForTimeout(800);
    await p.getByPlaceholder("Buscar por nombre o músculo...").fill(ex[1]); await p.waitForTimeout(400);
    await p.locator(".ex-card").first().click(); await p.locator(".modal-box").waitFor();
    if (await p.getByText(/Archivar/).count()) throw new Error("sigue diciendo Archivar");
    await p.getByRole("button", { name: "Eliminar ejercicio" }).click(); await p.locator(".del-ask").getByText(/rutina/).waitFor({ timeout: 5000 });
    await p.locator(".modal-box").screenshot({ path: `${S}/del_ex_confirm.png` });
    await p.getByRole("button", { name: "Sí, eliminar" }).click(); await p.locator(".modal-box").waitFor({ state: "detached", timeout: 6000 });
    if (sql(`select count(*) from exercises where id='${ex[0]}'`) !== "0") throw new Error("no se borró");
    if (sql(`select count(*) from template_items where exercise_id='${ex[0]}'`) !== "0") throw new Error("quedó en rutinas");
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) throw new Error(`desborda ${over}px`);
  });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
