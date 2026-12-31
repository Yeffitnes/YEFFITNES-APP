// 31-dic (0073): "Entrar a la llamada". Yeff pega su enlace una vez (con basura alrededor, inválido, cambiarlo, quitarlo) y Camila
// lo tiene en la tarjeta de su sesión: antes solo el aviso, desde 15 min antes el botón, y nada si Yeff no lo ha puesto.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000", MEET = "https://meet.google.com/abc-defg-hij"; let fails = 0;
const sql = (q) => execSync("runuser -u postgres -- psql -d e2e -At", { input: q, cwd: "/tmp" }).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 300)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  sql(`update bookings set status='cancelled', cancelled_at=now()-interval '1 day', cancelled_by='client' where status='confirmed'`);
  const slot = sql(`insert into availability_slots (workspace_id, starts_at, kind) select id, now()+interval '20 hours', 'followup' from workspaces where slug='yeffitnes' returning id`).split("\n")[0];
  sql(`insert into bookings (workspace_id, slot_id, client_id, booked_by) select workspace_id, '${slot}', '${CA}', 'coach' from availability_slots where id='${slot}'`);
  const at = (x) => sql(`update availability_slots set starts_at=now()+interval '${x}' where id='${slot}'`);
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs); const card = c.locator(".sess-soon");
  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs); const row = j.locator(".cl-row").first(), dlg = j.getByRole("dialog", { name: "Enlace de tus llamadas" });
  const home = async (p, u) => { await p.goto(U + u, { waitUntil: "networkidle" }); await p.waitForTimeout(900); };
  await step("sin enlace: a Camila no le sale nada de llamada", async () => { at("5 minutes"); await home(c, "/inicio"); await card.waitFor(); if (await c.locator(".join-btn,.join-note").count()) throw new Error("salió"); at("20 hours"); });
  await step("Yeff: la fila invita a ponerlo; un texto cualquiera no se guarda", async () => {
    await home(j, "/coach"); await row.getByText("Pon el enlace de tus llamadas").waitFor(); await row.click(); await dlg.getByLabel("Enlace").fill("mi sala de meet"); await dlg.getByRole("button", { name: "Guardar" }).click(); await dlg.getByRole("alert").waitFor();
  });
  await step("pega la invitación completa y toma solo el enlace", async () => {
    await dlg.getByLabel("Enlace").fill(`Únete a la reunión: http://meet.google.com/abc-defg-hij  Teléfono: 123`); await dlg.getByText("Google Meet").waitFor(); await j.waitForTimeout(300); await j.screenshot({ path: `${S}/ll_modal.png` });
    await dlg.getByRole("button", { name: "Guardar" }).click(); await row.getByText("Tus llamadas: Google Meet").waitFor(); if (sql("select call_url from coach_settings") !== MEET) throw new Error(sql("select call_url from coach_settings"));
  });
  await step("Camila, el día antes: dice por dónde entra, sin botón", async () => { await home(c, "/inicio"); await c.locator(".join-note").getByText(/15 min antes, por Google Meet/).waitFor(); if (await c.locator(".join-btn").count()) throw new Error("botón antes de tiempo"); await card.screenshot({ path: `${S}/ll_antes.png` }); });
  for (const [t, x] of [["10 min antes", "10 minutes"], ["empezada", "-5 minutes"]]) await step(`${t}: botón Entrar en Hoy, en Agenda y en el panel de Yeff`, async () => {
    at(x); await home(c, "/inicio"); const a = card.getByRole("link", { name: "Entrar a la llamada" }); await a.waitFor(); if ((await a.getAttribute("href")) !== MEET || (await a.getAttribute("rel")) !== "noopener noreferrer") throw new Error("enlace"); await card.screenshot({ path: `${S}/ll_${t.slice(0, 2)}.png` });
    const over = await c.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) throw new Error(`desborda ${over}`);
    await home(c, "/inicio/agenda"); await c.locator(".sess-row .join-btn").waitFor(); await home(j, "/coach"); await j.locator(".ss-btn.join").waitFor(); await j.locator(".ss-card").screenshot({ path: `${S}/ll_yeff.png` });
  });
  await step("la Agenda de Yeff también lo muestra (celular y computador) y lo puede quitar", async () => {
    const p = await (await ctxFor(b, "jeff", false)).newPage(); watch(p, "jeff-pc", errs); await home(p, "/coach/agenda"); await p.locator(".cl-row.light").waitFor(); await p.screenshot({ path: `${S}/ll_agenda_pc.png` });
    await home(j, "/coach/agenda"); await j.screenshot({ path: `${S}/ll_agenda.png` }); await row.click(); await dlg.getByRole("button", { name: "Quitar" }).click(); await row.getByText("Pon el enlace de tus llamadas").waitFor(); if (sql("select call_url is null from coach_settings") !== "t") throw new Error("no se quitó");
  });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
