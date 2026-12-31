// 31-dic (0072): confirmar la sesión. Camila tiene sesión mañana.
// - En Hoy confirma ("Ahí estaré"), cambia, dice "No puedo" con motivo, se arrepiente; también desde Agenda. Yeff lo ve en vivo en
//   el panel (con motivo y "Cancelar y liberar"), en Próximas sesiones y en la campana. Si falla la red, la respuesta vuelve atrás.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync("runuser -u postgres -- psql -d e2e -At", { input: q, cwd: "/tmp" }).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 300)); } };
const until = async (fn, what, ms = 8000) => { const t = Date.now(); for (;;) { if (await fn()) return; if (Date.now() - t > ms) throw new Error(what); await new Promise((r) => setTimeout(r, 200)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  sql(`update bookings set status='cancelled', cancelled_at=now()-interval '1 day', cancelled_by='client' where status='confirmed'`);
  const slot = sql(`insert into availability_slots (workspace_id, starts_at, kind) select id, ((now() at time zone 'America/Bogota')::date + 1 + time '07:00') at time zone 'America/Bogota', 'followup' from workspaces where slug='yeffitnes' on conflict (workspace_id, starts_at) do update set status='open', kind='followup' returning id`).split("\n")[0];
  const bid = sql(`insert into bookings (workspace_id, slot_id, client_id, booked_by, created_at) select workspace_id, '${slot}', '${CA}', 'client', now()-interval '2 hours' from availability_slots where id='${slot}' returning id`).split("\n")[0];
  const row = () => sql(`select coalesce(client_reply,'-')||'|'||coalesce(client_reply_note,'-')||'|'||status from bookings where id='${bid}'`);
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs); const card = c.locator(".sess-soon");
  const fits = async (p, sel) => { const r = await p.evaluate((q) => { const o = document.documentElement.scrollWidth - innerWidth, k = [...document.querySelectorAll(q + " button," + q + " a")].map((e) => [e.textContent.trim(), Math.round(e.getBoundingClientRect().height), e.scrollWidth - e.clientWidth]); return { o, k }; }, sel); if (r.o > 1) throw new Error(`desborda ${r.o}px`); const cut = r.k.filter((x) => x[2] > 1); if (cut.length) throw new Error(`cortado: ${JSON.stringify(cut)}`); };
  for (const w of [340, 390]) await step(`[${w}] sin responder: "Ahí estaré" y "No puedo" en la tarjeta`, async () => {
    await c.setViewportSize({ width: w, height: 844 }); await c.goto(U + "/inicio", { waitUntil: "networkidle" }); await card.waitFor(); await c.waitForTimeout(700);
    if (!(await card.getByRole("button", { name: "Ahí estaré" }).isVisible()) || !(await card.getByRole("button", { name: "No puedo" }).isVisible())) throw new Error("faltan botones");
    await fits(c, ".sess-soon"); await c.screenshot({ path: `${S}/cf_hoy_${w}.png` });
  });
  await step("sin internet: la respuesta vuelve atrás y lo dice", async () => {
    await c.route("**/rpc/answer_booking", (r) => r.abort()); await card.getByRole("button", { name: "Ahí estaré" }).click(); await c.getByText(/No pudimos completar la acción/).waitFor(); await card.getByRole("button", { name: "Ahí estaré" }).waitFor(); await c.unroute("**/rpc/answer_booking"); if (!row().startsWith("-")) throw new Error(row());
  });
  await step("confirma: queda guardado y sigue al recargar", async () => {
    await card.getByRole("button", { name: "Ahí estaré" }).click(); await card.getByText("Confirmaste que vas").waitFor(); await until(() => row().startsWith("yes|"), "no se guardó");
    await c.reload({ waitUntil: "networkidle" }); await card.getByText("Confirmaste que vas").waitFor(); await card.screenshot({ path: `${S}/cf_si.png` });
  });
  await step("la agenda dice Confirmada", async () => { await c.goto(U + "/inicio/agenda", { waitUntil: "networkidle" }); const r = c.locator(".sess-row").first(); await r.getByText("Confirmada", { exact: true }).waitFor(); await fits(c, ".sess-row"); await r.scrollIntoViewIfNeeded(); await r.screenshot({ path: `${S}/cf_agenda.png` }); });
  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs); const ss = j.locator(".ss-card");
  await step("Yeff ve quién confirmó", async () => { await j.goto(U + "/coach", { waitUntil: "networkidle" }); await ss.getByText("Confirmó", { exact: true }).waitFor(); await ss.getByText("1 de 1 confirmó").waitFor(); await ss.screenshot({ path: `${S}/cf_yeff_si.png` }); });
  await step("no puede: pide motivo, avisa y la sesión sigue reservada", async () => {
    await c.goto(U + "/inicio", { waitUntil: "networkidle" }); await card.getByRole("button", { name: "Cambiar" }).click(); await card.getByRole("button", { name: "No puedo" }).click();
    const m = c.getByRole("dialog"); await m.getByRole("button", { name: "Me siento mal" }).click(); await m.getByLabel(/Algo más/).fill("puedo el jueves"); await c.waitForTimeout(300); await c.screenshot({ path: `${S}/cf_modal.png` });
    await m.getByRole("button", { name: "Avisarle a Yeff" }).click(); await card.getByText("Le avisamos a Yeff que no puedes").waitFor(); await card.getByRole("link", { name: "Escribirle a Yeff" }).waitFor(); await until(() => row() === "no|Me siento mal. puedo el jueves|confirmed", row()); await m.waitFor({ state: "detached" }); await c.waitForTimeout(3500); await card.screenshot({ path: `${S}/cf_no.png` });
  });
  await step("Yeff lo ve en rojo con el motivo, en la campana y en Próximas sesiones", async () => {
    await j.reload({ waitUntil: "networkidle" }); await ss.getByText("No puede", { exact: true }).waitFor(); await ss.getByText(/puedo el jueves/).waitFor(); await fits(j, ".ss-card"); await ss.screenshot({ path: `${S}/cf_yeff_no.png` });
    await j.getByRole("button", { name: /^Avisos/ }).first().click(); await j.getByText(/Camila.* no puede ir a su sesión de mañana/).waitFor(); await j.getByRole("button", { name: /^Avisos/ }).first().click();
    await j.goto(U + "/coach/agenda", { waitUntil: "networkidle" }); await j.getByRole("button", { name: /Próximas sesiones/ }).click(); await j.locator(".ag-sheet").getByText("No puede", { exact: true }).waitFor(); await j.waitForTimeout(400); await j.screenshot({ path: `${S}/cf_proximas.png` });
  });
  await step("se arrepiente: Sí puedo", async () => { await card.getByRole("button", { name: "Sí puedo" }).click(); await card.getByText("Confirmaste que vas").waitFor(); await until(() => row() === "yes|-|confirmed", row()); });
  await step("Yeff cancela y libera desde el panel; a Camila ya no le sale", async () => {
    sql(`update bookings set client_reply='no', client_reply_note=null where id='${bid}'`); await j.goto(U + "/coach", { waitUntil: "networkidle" }); await ss.getByRole("button", { name: "Cancelar y liberar" }).click(); await j.getByRole("button", { name: "Sí, cancelar sesión" }).click(); await ss.waitFor({ state: "detached" });
    if (!row().endsWith("cancelled")) throw new Error(row()); await c.reload({ waitUntil: "networkidle" }); await c.waitForTimeout(800); if (await card.count()) throw new Error("sigue la tarjeta");
  });
  const bad = errs.filter((e) => !/answer_booking|Failed to fetch/.test(e)); console.log(bad.length ? bad.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || bad.length ? 1 : 0); })();
