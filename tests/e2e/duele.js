// 31-dic (0074): "Me duele". Camila avisa en un ejercicio de hoy, corrige y lo retira; Yeff lo ve en el panel, la campana y la ficha,
// lo cambia por otro ejercicio en todo su plan con un mensaje, y a ella le sale arriba con el plan ya cambiado.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync("runuser -u postgres -- psql -d e2e -At", { input: q, cwd: "/tmp" }).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 300)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs); const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs);
  const home = async (p, u) => { await p.goto(U + u, { waitUntil: "networkidle" }); await p.waitForTimeout(900); };
  const over = async (p) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 1) throw new Error(`desborda ${o}px`); };
  const row = () => sql(`select area||'|'||level||'|'||coalesce(note,'-')||'|'||status from pain_reports order by created_at desc limit 1`), dlg = c.getByRole("dialog", { name: "¿Dónde te duele?" });
  let ex = ""; const openEx = async () => { await home(c, "/inicio"); const r = c.locator(".exercise-list .ex-row").first(); ex = (await r.locator(".ex-name").innerText()).split("\n")[0].trim(); await r.click(); await c.waitForTimeout(400); };
  for (const w of [340, 390]) await step(`[${w}] el botón está en el ejercicio y la ventana cabe`, async () => {
    await c.setViewportSize({ width: w, height: 844 }); await openEx(); await c.getByRole("button", { name: "Me duele", exact: true }).click(); await dlg.waitFor(); await over(c);
    if (await dlg.getByRole("button", { name: "Avisarle a Yeff" }).isEnabled()) throw new Error("deja enviar vacío"); await c.waitForTimeout(300); await c.screenshot({ path: `${S}/du_modal_${w}.png` });
    const cut = await dlg.evaluate((d) => [...d.querySelectorAll("button,b,small")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline").map((e) => e.textContent)); if (cut.length) throw new Error(`cortado: ${cut}`);
    await dlg.getByRole("button", { name: "Cancelar" }).click();
  });
  await step("avisa: rodilla, fuerte, con nota; sale la advertencia y queda en el ejercicio", async () => {
    await c.getByRole("button", { name: "Me duele", exact: true }).click(); await dlg.getByRole("button", { name: "Rodilla" }).click(); await dlg.getByRole("button", { name: /Fuerte/ }).click(); await dlg.getByRole("note").getByText(/consulta a un médico/).waitFor(); await dlg.getByLabel(/Cuéntale más/).fill("al bajar");
    await dlg.getByRole("button", { name: "Avisarle a Yeff" }).click(); await c.getByText("Rodilla · molestia fuerte").waitFor(); if (row() !== "rodilla|3|al bajar|open") throw new Error(row()); await c.getByText("Molestia avisada").waitFor(); await c.waitForTimeout(3500); await c.locator(".pn-strip").scrollIntoViewIfNeeded(); await c.screenshot({ path: `${S}/du_avisado.png` });
  });
  await step("corrige a leve y luego lo retira", async () => {
    await c.getByRole("button", { name: "Corregir" }).click(); if ((await dlg.getByRole("button", { name: "Rodilla" }).getAttribute("aria-pressed")) !== "true") throw new Error("no recuerda la zona"); await dlg.getByRole("button", { name: /Leve/ }).click(); await dlg.getByRole("button", { name: "Avisarle a Yeff" }).click(); await c.getByText("Rodilla · molestia leve").waitFor(); if (sql("select count(*) from pain_reports") !== "1") throw new Error("duplicó");
    await c.getByRole("button", { name: "Ya no me duele" }).click(); await c.getByRole("button", { name: "Me duele", exact: true }).waitFor(); await c.waitForTimeout(700); if (!row().endsWith("cancelled")) throw new Error(row());
  });
  await step("vuelve a avisar; Yeff lo ve en el panel y en la campana", async () => {
    await c.getByRole("button", { name: "Me duele", exact: true }).click(); await dlg.getByRole("button", { name: "Espalda baja" }).click(); await dlg.getByRole("button", { name: /Moderada/ }).click(); await dlg.getByLabel(/Cuéntale más/).fill("desde la segunda serie"); await dlg.getByRole("button", { name: "Avisarle a Yeff" }).click(); await c.getByText("Espalda baja · molestia moderada").waitFor();
    await home(j, "/coach"); const k = j.locator("#molestias"); await k.getByText("A 1 cliente le duele algo").waitFor(); await over(j); await k.scrollIntoViewIfNeeded(); await k.screenshot({ path: `${S}/du_panel.png` });
    const bell = j.getByRole("button", { name: /^Avisos/ }).first(); await bell.click(); await j.getByText(/Camila.*: le molesta en/).waitFor(); await bell.click();
  });
  let nuevo = "";
  await step("Yeff lo atiende: busca otro ejercicio, escribe y lo cambia en todo el plan", async () => {
    const EX = sql(`select exercise_id from pain_reports where status='open'`), antes = sql(`select count(*) from plan_items pi join plan_days d on d.id=pi.plan_day_id join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active'`), n = sql(`select count(*) from plan_items pi join plan_days d on d.id=pi.plan_day_id join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and pi.exercise_id='${EX}'`);
    nuevo = sql(`select name from exercises where active and id<>'${EX}' and sugg_seconds is null and id not in (select pi.exercise_id from plan_items pi where pi.client_id='${CA}') order by name limit 1`);
    await j.locator("#molestias").getByRole("button", { name: "Atender" }).click(); const d = j.getByRole("dialog", { name: "Atender a Camila" }); await d.waitFor(); await d.getByRole("searchbox").fill(nuevo.slice(0, 12)); await d.getByRole("group", { name: "Ejercicio nuevo" }).getByRole("button", { name: new RegExp(nuevo.slice(0, 10).replace(/[()]/g, "."), "i") }).first().click(); await d.getByLabel(/Mensaje para Camila/).fill("Prueba con este y me cuentas"); await over(j); await j.waitForTimeout(300); await j.screenshot({ path: `${S}/du_atender.png` });
    await d.getByRole("button", { name: "Cambiar y avisarle" }).click(); await d.waitFor({ state: "detached" }); await j.locator("#molestias").waitFor({ state: "detached" });
    const left = sql(`select count(*) from plan_items pi join plan_days d on d.id=pi.plan_day_id join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and pi.exercise_id='${EX}'`), total = sql(`select count(*) from plan_items pi join plan_days d on d.id=pi.plan_day_id join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active'`);
    if (left !== "0" || total !== antes) throw new Error(`quedan ${left}, total ${total}/${antes}`); nuevo = sql(`select changed_to from pain_reports where status='resolved'`); return `${n} días`;
  });
  await step("a Camila le sale arriba y su rutina ya trae el nuevo; Entendido lo quita", async () => {
    await home(c, "/inicio"); const nw = c.locator(".pn-news"); await nw.getByText(`Yeff cambió ${ex} por ${nuevo}`).waitFor(); await nw.getByText(/me cuentas/).waitFor(); await over(c); await c.screenshot({ path: `${S}/du_respuesta.png` });
    const names = await c.locator(".exercise-list .ex-name").allInnerTexts(); if (!names.some((x) => x.startsWith(nuevo)) || names.some((x) => x.trim() === ex)) throw new Error(names.join(", "));
    await nw.getByRole("button", { name: "Entendido" }).click(); await nw.waitFor({ state: "detached" }); await c.waitForTimeout(600); await home(c, "/inicio"); if (await nw.count()) throw new Error("volvió a salir");
  });
  await step("Yeff responde solo con un mensaje, sin cambiar el ejercicio (0076)", async () => {
    await home(c, "/inicio"); await c.locator(".exercise-list .ex-row").last().click(); await c.getByRole("button", { name: "Me duele", exact: true }).click(); await dlg.getByRole("button", { name: "Hombro" }).click(); await dlg.getByRole("button", { name: /Leve/ }).click(); await dlg.getByRole("button", { name: "Avisarle a Yeff" }).click(); await c.getByText("Hombro · molestia leve").waitFor(); const n0 = sql("select count(*) from plan_items");
    await home(j, "/coach"); await j.locator("#molestias").getByRole("button", { name: "Atender" }).click(); const d = j.getByRole("dialog", { name: "Atender a Camila" }); await d.getByRole("button", { name: "Solo marcar atendido" }).waitFor(); await d.getByLabel(/Mensaje para Camila/).fill("Baja el peso esta semana"); await d.getByRole("button", { name: "Enviar respuesta" }).click(); await d.waitFor({ state: "detached" }); if (sql("select count(*) from plan_items") !== n0) throw new Error("cambió el plan");
    await home(c, "/inicio"); await c.locator(".pn-news").getByText(/Yeff te respondió por tu hombro/).waitFor(); await c.locator(".pn-news").getByRole("button", { name: "Entendido" }).click();
  });
  await step("la ficha guarda la historia", async () => { await home(j, `/coach/clientes/${CA}?tab=Entrenamiento`); await j.getByRole("button", { name: /Ver 2 atendidas/ }).click(); await j.getByText(/cambiado por/).first().waitFor(); await over(j); await j.locator(".pc-card").screenshot({ path: `${S}/du_ficha.png` }); });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
