// 19-dic (pedido de Cristian, celular): "que el vídeo venga y no que uno vaya" y "que el teclado me deje donde estaba".
// 1) El vídeo de técnica (abierto desde el ejercicio, dentro de una tarjeta animada) sale centrado en la pantalla aunque la página
//    esté desplazada; la página no se mueve al abrir ni al cerrar. Igual una ventana del coach (Editar rutina).
// 2) Teclado: al tocar repeticiones el menú de abajo se esconde; al salir del campo la página vuelve a donde estaba.
// Base recién creada (run.sh setup).
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync(`runuser -u postgres -- psql -d e2e -At -c "${q.replace(/"/g, '\\"')}"`).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
const centered = (loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), mid: Math.round((r.top + r.bottom) / 2 - innerHeight / 2), h: innerHeight }; });
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and d.weekday=extract(isodow from (now() at time zone 'America/Bogota'))::int order by d.week limit 1`);
  const ex = sql(`select exercise_id from plan_items where plan_day_id='${day}' order by position desc limit 1`);
  sql(`update exercises set video_ref='dQw4w9WgXcQ' where id='${ex}'`);
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  await c.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await c.waitForTimeout(900);
  const g = c.getByRole("button", { name: "Entendido" }); if (await g.count()) await g.first().click();

  await step("Vídeo de técnica: sale centrado en la pantalla y la página no se mueve al abrir ni al cerrar", async () => {
    const row = c.locator("#rutina .ex-row").last(); await row.scrollIntoViewIfNeeded(); await row.click(); await c.waitForTimeout(300);
    const link = c.locator(".ex-panel .tech-link").first(); await link.waitFor({ timeout: 4000 });
    await link.evaluate((e) => window.scrollTo(0, window.scrollY + e.getBoundingClientRect().top - innerHeight + 120));   // el botón abajo en la pantalla
    await c.waitForTimeout(300); const y0 = await c.evaluate(() => scrollY);
    await link.click(); const box = c.locator(".video-modal"); await box.waitFor(); await c.waitForTimeout(450);
    const r = await centered(box), y1 = await c.evaluate(() => scrollY);
    await c.screenshot({ path: `${S}/overlay_video.png` });
    if (r.top < 0 || r.bottom > r.h || Math.abs(r.mid) > 4) throw new Error(`no está centrado: ${JSON.stringify(r)}`);
    if (Math.abs(y1 - y0) > 2) throw new Error(`la página se movió al abrir: ${y0} → ${y1}`);
    await c.mouse.wheel(0, 600); await c.waitForTimeout(250);
    if (Math.abs((await c.evaluate(() => scrollY)) - y0) > 2) throw new Error("la página de atrás se desplazó con el vídeo abierto");
    await c.getByRole("button", { name: "Cerrar vídeo" }).click(); await box.waitFor({ state: "detached" }); await c.waitForTimeout(300);
    const y2 = await c.evaluate(() => scrollY); if (Math.abs(y2 - y0) > 2) throw new Error(`la página se movió al cerrar: ${y0} → ${y2}`);
    return `centro ${r.mid}px, página ${y0}→${y1}→${y2}`;
  });

  await step("Teclado: el menú de abajo se esconde mientras se escribe y la página vuelve a donde estaba", async () => {
    const row = c.locator("#rutina .ex-row").first(); if ((await row.getAttribute("aria-expanded")) !== "true") await row.click();
    const inp = c.getByRole("spinbutton", { name: "Repeticiones serie 1" }).first(); await inp.waitFor();
    await inp.evaluate((e) => window.scrollTo(0, window.scrollY + e.getBoundingClientRect().top - 260)); await c.waitForTimeout(300);
    const y0 = await c.evaluate(() => scrollY);
    await inp.tap(); await c.waitForTimeout(150);
    if (await c.locator(".bottom-nav").isVisible()) throw new Error("el menú de abajo sigue visible con el teclado");
    await c.evaluate(() => window.scrollTo(0, scrollY + 300)); await c.waitForTimeout(150);   // lo que hace el teclado: subir la página
    await c.getByRole("spinbutton", { name: "Peso serie 1 en kilos" }).first().tap(); await c.waitForTimeout(150);   // pasar a otro campo no cuenta
    if (await c.locator(".bottom-nav").isVisible()) throw new Error("el menú volvió al pasar de campo");
    await c.evaluate(() => document.activeElement.blur()); await c.waitForTimeout(1200);
    const y1 = await c.evaluate(() => scrollY);
    if (!(await c.locator(".bottom-nav").isVisible())) throw new Error("el menú no volvió al cerrar el teclado");
    if (Math.abs(y1 - y0) > 3) throw new Error(`no volvió a donde estaba: ${y0} → ${y1}`);
    return `página ${y0} → ${y1}`;
  });

  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs);
  await step("Coach: 'Editar rutina' desde abajo de la lista sale centrada y al cerrar no mueve la página", async () => {
    await j.goto(`${U}/coach/catalogo/rutinas`, { waitUntil: "networkidle" }); await j.waitForTimeout(800);
    const last = j.locator(".cat-row").last(); await last.scrollIntoViewIfNeeded(); await last.locator(".cat-row-head").click(); await j.waitForTimeout(300);
    const ed = last.getByRole("button", { name: /Editar/ }).first(); await ed.scrollIntoViewIfNeeded(); const y0 = await j.evaluate(() => scrollY);
    await ed.click(); const box = j.locator(".modal-box"); await box.waitFor(); await j.waitForTimeout(400);
    const r = await centered(box); if (r.top < 0 || r.bottom > r.h + 1) throw new Error(`fuera de la pantalla: ${JSON.stringify(r)}`);
    await j.getByRole("button", { name: "Cerrar", exact: true }).click(); await box.waitFor({ state: "detached" }); await j.waitForTimeout(300);
    const y1 = await j.evaluate(() => scrollY); if (Math.abs(y1 - y0) > 2) throw new Error(`se movió al cerrar: ${y0} → ${y1}`);
    return `página ${y0}→${y1}`;
  });
  sql(`update exercises set video_ref=null where id='${ex}'`);
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
