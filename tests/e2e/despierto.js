// 25-dic: el teléfono no se suspende mientras haya un reloj andando (lib/wakelock.ts). Se simula el permiso del teléfono. Base recién creada.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const U = "http://localhost:3000"; let fails = 0;
const sql = (q) => execSync("runuser -u postgres -- psql -d e2e -At", { input: q, cwd: "/tmp" }).toString().trim();
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const day = sql(`select d.id from plan_days d join training_plans t on t.id=d.plan_id join clients c on c.id=t.client_id where c.profile_id='00000000-0000-0000-0000-00000000000a' and t.status='active' and d.weekday=extract(isodow from (now() at time zone 'America/Bogota')::date)::int order by d.week limit 1`);
  const [i1, i2] = sql(`select id from plan_items where plan_day_id='${day}' order by position`).split("\n");
  sql(`update plan_items set work_seconds=60,reps='60 s',sets=2,rest_seconds=5,superset_next=false where id='${i1}'; update plan_items set work_seconds=null,reps='10',sets=3,rest_seconds=60,target_weight=null where id='${i2}'`);
  const x = await ctxFor(b, "camila", true); await x.addInitScript(() => {
    const w = (window.__wl = { held: 0, asked: 0, deny: 0, delay: 0, last: null });
    Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request: async () => { w.asked++; if (w.delay) await new Promise((r) => setTimeout(r, w.delay)); if (w.deny > 0) { w.deny--; throw new DOMException("Permission was denied", "NotAllowedError"); }
      const l = new EventTarget(); let on = true; w.held++; l.release = async () => { if (on) { on = false; w.held--; l.dispatchEvent(new Event("release")); } }; w.last = l; return l; } } });
  });
  const c = await x.newPage(); watch(c, "camila", errs);
  const btn = (name) => c.getByRole("button", { name, exact: true }), held = () => c.evaluate(() => window.__wl.held), set = (o) => c.evaluate((o) => Object.assign(window.__wl, o), o);
  const is = async (n, m, t = 1500) => { const t0 = Date.now(); while (Date.now() - t0 < t) { if ((await held()) === n) return; await c.waitForTimeout(50); } throw new Error(`${m}: ${await held()} (esperaba ${n})`); };
  const load = async (k) => { await c.goto(U + "/inicio", { waitUntil: "networkidle" }); await c.waitForTimeout(900); const g = btn("Entendido"); if (await g.count()) await g.first().click(); if (k != null) await c.locator("#rutina .ex-row").nth(k).click(); };
  const start = () => c.getByRole("button", { name: /Iniciar cronómetro/ }).click(), close = async () => { await btn("Salir del cronómetro").click(); const s = btn("Salir sin guardar"); if (await s.count()) await s.click(); await c.locator(".fx").waitFor({ state: "detached" }); };

  await step("Sin reloj no se pide; con el cronómetro (también en pausa) queda encendida y al salir se suelta", async () => { await load(0); if (await held()) throw new Error("encendida sin reloj"); await start(); await is(1, "cronómetro"); await btn("Pausar").click(); await is(1, "en pausa"); await close(); await is(0, "al salir"); });
  await step("El teléfono la niega: se reintenta con un toque y solo", async () => { await set({ deny: 1 }); await start(); await c.waitForTimeout(400); await is(0, "negada", 100); await c.locator(".fx-main").click(); await is(1, "tras un toque"); await close(); await is(0, "al salir"); await set({ deny: 1 }); await start(); await is(1, "sola", 6000); });
  await step("El sistema la suelta: se recupera sola", async () => { await c.evaluate(() => window.__wl.last.release()); await is(0, "soltada", 300); await is(1, "recuperada", 6000); await close(); await is(0, "al salir"); });
  await step("Se cierra mientras el teléfono responde: no queda encendida para siempre", async () => { await set({ delay: 900 }); await start(); await c.waitForTimeout(100); await close(); await c.waitForTimeout(1500); await is(0, "al salir", 100); await set({ delay: 0 }); });
  for (const v of ["small", "big"]) await step(`Descanso ${v === "small" ? "pequeño" : "grande"} y temporizador a mano`, async () => {
    await c.evaluate((v) => localStorage.setItem("yf.restView", v), v); await load(1); const n = v === "small" ? 1 : 2; await c.getByLabel(`Repeticiones serie ${n}`).first().fill("10"); await btn(`Guardar serie ${n}`).first().click(); await is(1, "descanso");
    await c.getByRole("button", { name: /Saltar|Cerrar|Quitar descanso/ }).first().click(); await is(0, "al saltar"); await btn("Temporizador").click(); await is(1, "temporizador"); });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
