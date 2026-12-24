// 22-dic (0068): ejercicios por tiempo y cronómetro en pantalla completa; descanso en grande; programa y días diseñados en el cliente.
// Base recién creada (run.sh setup); necesita la 0068.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync(`runuser -u postgres -- psql -d e2e -At -c "${q.replace(/"/g, '\\"')}"`).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
const over = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
(async () => { const b = await chromium.launch(), errs = [];
  const CA = sql(`select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'`);
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id where t.client_id='${CA}' and t.status='active' and d.weekday=extract(isodow from (now() at time zone 'America/Bogota'))::int and (select count(*) from plan_items i where i.plan_day_id=d.id)>=2 order by d.week limit 1`);
  const plan = sql(`select name from training_plans where client_id='${CA}' and status='active' limit 1`);
  sql(`delete from routine_templates where name in ('Core por tiempo','Core plancha')`); sql(`delete from exercises where name='Plancha de prueba'`); sql(`delete from workout_logs where client_id='${CA}' and log_date=(now() at time zone 'America/Bogota')::date`);
  const ex = sql(`select name from exercises where active order by name limit 1`);
  const j = await (await ctxFor(b, "jeff", true)).newPage(); watch(j, "jeff", errs);

  await step("Catálogo (0069): al crear el ejercicio se elige 'Tiempo' y en una rutina sale solo por tiempo", async () => {
    await j.goto(`${U}/coach/catalogo/ejercicios`, { waitUntil: "networkidle" }); await j.waitForTimeout(800);
    await j.getByRole("button", { name: "Nuevo ejercicio" }).first().click(); const m = j.locator(".modal-box"); await m.waitFor();
    await m.getByPlaceholder("Ej. Press banca").fill("Plancha de prueba");
    await m.getByRole("radio", { name: /Tiempo/ }).click();
    await m.getByLabel("Tiempo por serie", { exact: true }).fill("45");
    if (await m.getByPlaceholder("Ej. 8-12").count()) throw new Error("sigue el campo de repeticiones");
    await m.screenshot({ path: `${S}/tiempo_crear_ejercicio.png` });
    await m.getByRole("button", { name: "Guardar", exact: true }).click(); await m.waitFor({ state: "detached", timeout: 6000 });
    const v = sql(`select sugg_seconds||'|'||sugg_reps from exercises where name='Plancha de prueba'`); if (v !== "45|45 s") throw new Error(`guardó ${v}`);
    await j.locator(".ex-card", { hasText: "Plancha de prueba" }).locator(".ex-tag.time").waitFor({ timeout: 3000 });
    await j.goto(`${U}/coach/catalogo/rutinas`, { waitUntil: "networkidle" }); await j.waitForTimeout(800);
    await j.getByRole("button", { name: "Nueva rutina" }).first().click(); await j.locator(".modal-box").waitFor();
    await j.getByLabel("Nombre", { exact: true }).fill("Core plancha");
    await j.getByLabel("Ejercicio 1", { exact: true }).selectOption({ label: "Plancha de prueba" });
    const sec = await j.getByLabel("Tiempo por serie del ejercicio 1", { exact: true }).inputValue(); if (sec !== "45") throw new Error(`la fila no salió por tiempo: ${sec}`);
    await j.getByRole("button", { name: "Cancelar" }).click(); return v;
  });

  await step("Rutina: 'Se cuenta por Tiempo' cambia repeticiones por segundos y se guarda", async () => {
    await j.goto(`${U}/coach/catalogo/rutinas`, { waitUntil: "networkidle" }); await j.waitForTimeout(800);
    await j.getByRole("button", { name: "Nueva rutina" }).first().click(); await j.locator(".modal-box").waitFor();
    await j.getByLabel("Nombre", { exact: true }).fill("Core por tiempo");
    await j.getByLabel("Ejercicio 1", { exact: true }).selectOption({ label: ex });
    await j.getByRole("radio", { name: /Tiempo/ }).first().click();
    const t = j.getByLabel("Tiempo por serie del ejercicio 1", { exact: true }); await t.fill("40");
    if (await j.getByLabel("Repeticiones del ejercicio 1").count()) throw new Error("sigue el campo de repeticiones");
    await j.locator(".modal-box").screenshot({ path: `${S}/tiempo_editor.png` });
    await j.getByRole("button", { name: "Guardar", exact: true }).click(); await j.locator(".modal-box").waitFor({ state: "detached", timeout: 6000 });
    const v = sql(`select ti.work_seconds||'|'||ti.reps from template_items ti join routine_templates r on r.id=ti.template_id where r.name='Core por tiempo'`);
    if (v !== "40|40 s") throw new Error(`guardó ${v}`); return v;
  });

  await step("Ficha: el coach pasa un ejercicio del día de hoy a tiempo solo para la clienta", async () => {
    await j.goto(`${U}/coach/clientes/${CA}?tab=Entrenamiento`, { waitUntil: "networkidle" }); await j.waitForTimeout(1200);
    await j.locator(".tp-dayc .tp-item").first().getByRole("radio", { name: /Tiempo/ }).click(); await j.waitForTimeout(1200);
    let v = sql(`select work_seconds||'|'||reps from plan_items where plan_day_id='${day}' order by position limit 1`);
    if (v !== "30|30 s") throw new Error(`quedó ${v}`);
    // 23-dic: en minutos (cardio largo): unidad "min", 20 → 1200 s
    const item = j.locator(".tp-dayc .tp-item").first();
    await item.getByRole("button", { name: /Cambiar a minutos/ }).click(); await j.waitForTimeout(300);
    const inp = item.locator(".dur input"); await inp.fill("20"); await inp.press("Enter"); await j.waitForTimeout(1200);
    v = sql(`select work_seconds||'|'||reps from plan_items where plan_day_id='${day}' order by position limit 1`);
    if (v !== "1200|20 min") throw new Error(`en minutos quedó ${v}`);
    await j.locator(".tp-dayc .tp-item").first().screenshot({ path: `${S}/tiempo_ficha.png` }); return v;
  });
  // Para que la prueba sea corta: 2 series de 6 s con 3 s de descanso.
  sql(`update plan_items set work_seconds=6, reps='6 s', sets=2, rest_seconds=3 where id=(select id from plan_items where plan_day_id='${day}' order by position limit 1)`);
  const first = sql(`select e.name from plan_items i join exercises e on e.id=i.exercise_id where i.plan_day_id='${day}' order by i.position limit 1`);

  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  await step("Hoy: el día lleva su cabecera diseñada (programa, día N de N, nombre completo)", async () => {
    await c.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await c.waitForTimeout(900);
    const g = c.getByRole("button", { name: "Entendido" }); if (await g.count()) await g.first().click();
    const h = c.locator("#rutina .dtl"); await h.waitFor();
    const t = (await h.innerText()).replace(/\n/g, " ");
    if (!t.toUpperCase().includes(plan.toUpperCase()) || !/D[ÍI]A 1 DE/i.test(t)) throw new Error(t);
    const fs = await h.locator(".dtl-name").evaluate((e) => parseFloat(getComputedStyle(e).fontSize)); if (fs < 22) throw new Error(`nombre pequeño: ${fs}px`);
    await h.screenshot({ path: `${S}/tiempo_hoy_titulo.png` }); return t.slice(0, 90);
  });

  await step("Hoy: 'Iniciar cronómetro' abre la pantalla completa, 5 s para prepararse y cuenta el tiempo del coach", async () => {
    const row = c.locator("#rutina .ex-row", { hasText: first }).first(); await row.click();
    const go = c.getByRole("button", { name: /Iniciar cronómetro/ }); await go.waitFor(); await go.click();
    const fx = c.locator(".fx"); await fx.waitFor();
    const lab = await fx.locator(".fx-label").innerText(); if (!/prep/i.test(lab)) throw new Error(`no empezó preparando: ${lab}`);
    const n0 = Number(await fx.locator(".fx-num").innerText()); if (n0 < 4 || n0 > 5) throw new Error(`cuenta de preparación: ${n0}`);
    const big = await fx.locator(".fx-num").evaluate((e) => parseFloat(getComputedStyle(e).fontSize)); if (big < 120) throw new Error(`números pequeños: ${big}px`);
    await c.waitForTimeout(450); await c.screenshot({ path: `${S}/tiempo_prep.png` });
    await c.waitForFunction(() => document.querySelector(".fx")?.classList.contains("fx-work"), null, { timeout: 8000 });
    await c.waitForTimeout(1500); await c.screenshot({ path: `${S}/tiempo_work.png` });
    await c.waitForFunction(() => document.querySelector(".fx")?.classList.contains("fx-rest"), null, { timeout: 9000 });
    await c.screenshot({ path: `${S}/tiempo_rest.png` });
    const s1 = sql(`select coalesce(seconds::text,'-')||'/'||coalesce(reps::text,'-') from set_logs sl join workout_logs w on w.id=sl.workout_log_id where w.client_id='${CA}' and w.log_date=(now() at time zone 'America/Bogota')::date and sl.set_number=1 and sl.exercise_name='${first}'`);
    if (s1 !== "6/-") throw new Error(`serie 1 guardada: ${s1}`);
    // Sigue solo: descanso → prepárate → serie 2 (se salta la preparación para ir rápido) → listo y se cierra
    await c.waitForFunction(() => document.querySelector(".fx")?.classList.contains("fx-prep"), null, { timeout: 6000 });
    if (!/Serie 2 de 2/i.test(await fx.locator(".fx-title").innerText())) throw new Error("no pasó a la serie 2");
    await fx.getByRole("button", { name: "Empezar ya" }).click();
    await c.waitForFunction(() => document.querySelector(".fx")?.classList.contains("fx-end"), null, { timeout: 10000 });
    await fx.waitFor({ state: "detached", timeout: 5000 });
    const n = sql(`select count(*) from set_logs sl join workout_logs w on w.id=sl.workout_log_id where w.client_id='${CA}' and w.log_date=(now() at time zone 'America/Bogota')::date and sl.exercise_name='${first}' and sl.seconds=6`);
    if (n !== "2") throw new Error(`series por tiempo guardadas: ${n}`); return "2 series de 6 s";
  });

  await step("Descanso entre series (23-dic): panel grande abajo, distinto del cronómetro; −15/+15, volver a contar, pequeño y grande", async () => {
    const row = c.locator("#rutina .ex-row").nth(1); if ((await row.getAttribute("aria-expanded")) !== "true") await row.click();
    await c.getByRole("spinbutton", { name: "Repeticiones serie 1" }).first().fill("12");
    await c.getByRole("button", { name: "Guardar serie 1" }).first().click();
    const d = c.locator(".rdock"); await d.waitFor({ timeout: 3000 });
    if (await c.locator(".fx").count()) throw new Error("abrió la pantalla del cronómetro por tiempo");
    const fs = await d.locator(".rdock-num").evaluate((e) => parseFloat(getComputedStyle(e).fontSize)); if (fs < 90) throw new Error(`descanso pequeño: ${fs}px`);
    if (!/Sigue: Serie 2 de/i.test(await d.innerText())) throw new Error("no dice qué sigue");
    const sec = (t) => t.includes(":") ? Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]) : Number(t);
    const a = await d.locator(".rdock-num").innerText(); await d.getByRole("button", { name: "+15 s" }).click(); await c.waitForTimeout(300);
    const b2 = await d.locator(".rdock-num").innerText(); if (sec(b2) - sec(a) < 13) throw new Error(`+15 no sumó: ${a} → ${b2}`);
    await d.getByRole("button", { name: "30 s" }).click(); await c.waitForTimeout(300);
    const c3 = sec(await d.locator(".rdock-num").innerText()); if (c3 > 30 || c3 < 28) throw new Error(`volver a contar 30 s: ${c3}`);
    const r = await d.boundingBox(); if (r.y + r.height > 844 - 60) throw new Error("tapa el menú de abajo");
    await c.screenshot({ path: `${S}/descanso_panel.png` });
    await d.getByRole("button", { name: "Hacer pequeño el descanso" }).click(); await c.locator(".rest-bar").waitFor();
    await c.locator(".rest-main").click(); await d.waitFor();
    await d.getByRole("button", { name: "Saltar" }).click(); await d.waitFor({ state: "detached" });
    if (await c.locator(".rest-bar, .rdock").count()) throw new Error("siguió después de saltar"); return `${a} → ${b2} → ${c3} s`;
  });

  await step("Temporizador a mano en la rutina: abre el mismo panel con 1 minuto", async () => {
    await c.getByRole("button", { name: "Temporizador" }).click(); const d = c.locator(".rdock"); await d.waitFor();
    const t = await d.locator(".rdock-num").innerText(); if (!/^(1:00|0:59|0:58)$/.test(t)) throw new Error(t);
    await d.getByRole("button", { name: "Saltar" }).click(); await d.waitFor({ state: "detached" }); return t;
  });

  await step("Ajustes del perfil: el descanso pequeño queda guardado; predeterminado grande", async () => {
    await c.getByRole("button", { name: "Mi perfil" }).click(); await c.getByRole("menuitem", { name: "Ajustes" }).click();
    const m = c.locator(".modal-box"); await m.waitFor();
    if ((await m.getByRole("radio", { name: /Grande/ }).getAttribute("aria-checked")) !== "true") throw new Error("el predeterminado no es Grande");
    await m.screenshot({ path: `${S}/ajustes_descanso.png` });
    await m.getByRole("radio", { name: /Pequeño/ }).click(); await m.getByRole("button", { name: "Cerrar" }).click();
    await c.reload({ waitUntil: "networkidle" }); await c.waitForTimeout(700);
    await c.getByRole("button", { name: "Temporizador" }).click(); await c.locator(".rest-bar").waitFor();
    if (await c.locator(".rdock").count()) throw new Error("salió grande con Pequeño elegido");
    await c.locator(".rest-bar").getByRole("button", { name: "Saltar" }).click();
    await c.evaluate(() => localStorage.removeItem("yf.restView"));
  });

  await step("Hoy ya no muestra la tarjeta 'Día completado'", async () => {
    if (await c.locator(".dc-guide").count()) throw new Error("sigue la tarjeta");
  });

  await step("Mi plan: la tarjeta es como 'Plan de entrenamiento' del coach; el día va en una línea (sin la banda de Hoy)", async () => {
    await c.goto(`${U}/inicio/plan`, { waitUntil: "networkidle" }); await c.waitForTimeout(900);
    const h = c.locator(".pgh"); await h.waitFor();
    if (!/plan de entrenamiento/i.test(await h.locator(".pgh-eyebrow").innerText())) throw new Error("no dice Plan de entrenamiento");
    if ((await h.locator(".pgh-name").innerText()).trim() !== plan) throw new Error("sin el nombre del programa");
    const st = (await h.locator(".pgh-stats").innerText()).replace(/\n/g, " ");
    if (!/días?/.test(st) || !/ejercicios/.test(st) || !/minutos/.test(st) || !/por semana/i.test(st) || (await h.locator(".pgh-stats > div").count()) !== 3) throw new Error(`datos: ${st}`);
    if (/se repite/.test(await h.innerText())) throw new Error("sigue 'la misma semana se repite'");
    const sh2 = await h.locator(".pgh-stats").evaluate((e) => e.getBoundingClientRect().height); if (sh2 > 80) throw new Error(`cuadros altos: ${sh2}px`);
    if (await c.locator(".card-day .dtl").count()) throw new Error("sigue la banda grande del día");
    // 24-dic (tarde): el nombre del día sale una sola vez, grande, sobre el vídeo; no en la tarjeta negra
    const v = c.locator(".card-day .rv-day"), nm = await v.locator(".rvd-name").innerText(); if (!nm.trim()) throw new Error("sin nombre del día");
    if (!/D[ÍI]A 1 DE/i.test(await v.innerText()) || !/ejercicio/.test(await v.innerText())) throw new Error(await v.innerText());
    if ((await h.innerText()).includes(nm) || (await c.locator(".card-day").innerText()).split(nm).length !== 2) throw new Error("el nombre del día se repite");
    const vf = await v.locator(".rvd-name").evaluate((e) => parseFloat(getComputedStyle(e).fontSize)); if (vf < 26) throw new Error(`nombre pequeño: ${vf}px`);
    const vh = (await v.boundingBox()).height; if (vh > 215) throw new Error(`zona del vídeo alta: ${vh}px`);
    if (await c.locator(".card-day .dmini").count()) throw new Error("sigue la cabecera grande del día");
    const rest = h.locator(".pgh-day:not(.train)").first(); await rest.click(); await c.waitForTimeout(200);
    if (!/descanso/i.test(await c.locator(".rest-card").innerText())) throw new Error("no cambió al tocar un día de descanso");
    await h.locator(".pgh-day.today").click(); await c.waitForTimeout(200);
    const tiles = await h.locator(".pgh-day.train").count(); if (tiles < 1) throw new Error("la semana no marca días de entreno");
    const cut = await c.evaluate(() => [...document.querySelectorAll(".rvd-name,.wk-name,.pgh-name")].filter((e) => e.scrollWidth > e.clientWidth + 1).length);
    if (cut) throw new Error(`${cut} nombres cortados`);
    const chip = await c.locator(".card-day .ex-chips", { hasText: "6 s" }).count(); if (!chip) throw new Error("el ejercicio por tiempo no muestra los segundos");
    const o = await over(c); if (o > 1) throw new Error(`desborda ${o}px`);
    await c.screenshot({ path: `${S}/tiempo_miplan.png`, fullPage: true }); return `${tiles} días`;
  });

  await step("Cronómetro acostado (horizontal): reloj y botones caben sin desplazarse", async () => {
    await c.setViewportSize({ width: 844, height: 390 });
    await c.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await c.waitForTimeout(700);
    sql(`delete from set_logs where exercise_name='${first}' and workout_log_id in (select id from workout_logs where client_id='${CA}' and log_date=(now() at time zone 'America/Bogota')::date) and set_number=2`);
    await c.reload({ waitUntil: "networkidle" }); await c.waitForTimeout(700);
    await c.locator("#rutina .ex-row", { hasText: first }).first().click();
    await c.getByRole("button", { name: /Seguir con la serie 2/ }).click(); const fx = c.locator(".fx"); await fx.waitFor(); await c.waitForTimeout(300);
    const fit = await c.evaluate(() => { const r = [".fx-clock", ".fx-acts"].map((s) => document.querySelector(s).getBoundingClientRect()); return r.every((x) => x.top >= 0 && x.bottom <= innerHeight + 1 && x.right <= innerWidth + 1); });
    await c.screenshot({ path: `${S}/tiempo_horizontal.png` });
    await fx.getByRole("button", { name: "Salir del cronómetro" }).click();
    if (!fit) throw new Error("algo queda fuera de la pantalla");
  });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
