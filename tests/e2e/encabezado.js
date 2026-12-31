// 25-dic (tarde): encabezado del cliente en una sola fila (celular) y acentos negros en el panel de Yeff en computador.
const { execSync } = require("child_process");
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 300)); } };
(async () => { const b = await chromium.launch(), errs = [];
  const CA = execSync("runuser -u postgres -- psql -d e2e -At", { input: "select id from clients where profile_id='00000000-0000-0000-0000-00000000000a'", cwd: "/tmp" }).toString().trim();
  const c = await (await ctxFor(b, "camila", true)).newPage(); watch(c, "camila", errs);
  for (const w of [390, 340, 820]) await step(`Cliente ${w} px: logo, mensajes, avisos y foto en una fila, sin encimarse; los menús caben`, async () => {
    await c.setViewportSize({ width: w, height: 844 }); await c.goto(U + "/inicio", { waitUntil: "networkidle" }); await c.waitForTimeout(900); const g = c.getByRole("button", { name: "Entendido" }); if (await g.count()) await g.first().click();
    const r = await c.evaluate(() => [...document.querySelectorAll(".p-head img, .p-head .act-btn, .p-head .pm-btn")].map((e) => { const x = e.getBoundingClientRect(); return { l: x.left, r: x.right, m: x.top + x.height / 2 }; }).sort((a, z) => a.l - z.l));
    if (r.length !== 4) throw new Error(`${r.length} piezas`); for (let i = 1; i < 4; i++) if (r[i].l < r[i - 1].r + 4 || Math.abs(r[i].m - r[0].m) > 8) throw new Error(JSON.stringify(r));
    await c.screenshot({ path: `${S}/encabezado_${w}.png` });
    for (const [n, q] of [[/^Avisos/, ".act-pop"], ["Mi perfil", ".pm-menu"]]) { const x = c.locator(".p-head").getByRole("button", { name: n }); await x.click(); const m = c.locator(q); await m.waitFor(); const z = await m.boundingBox(); if (z.x < 0 || z.x + z.width > w) throw new Error(`${q} se sale: ${JSON.stringify(z)}`); await x.click(); await m.waitFor({ state: "detached" }); }
  });
  await step("Cliente en computador: mensajes y avisos siguen arriba a la derecha", async () => { const p = await (await ctxFor(b, "camila", false)).newPage(); await p.goto(U + "/inicio", { waitUntil: "networkidle" }); await p.waitForTimeout(900); if (await p.locator(".p-head .m-logo").isVisible()) throw new Error("logo repetido"); if (!(await p.locator(".p-head .act-btn").first().isVisible())) throw new Error("sin mensajes"); await p.screenshot({ path: `${S}/encabezado_pc.png` }); });
  await step("Cliente en computador: su foto del menú, negra con brillo rojo", async () => { const p = await (await ctxFor(b, "camila", false)).newPage(); await p.goto(U + "/inicio", { waitUntil: "networkidle" }); const x = p.locator(".side-client .side-avatar"), s = await x.evaluate((e) => { const c = getComputedStyle(e); return c.backgroundImage + c.backgroundColor; }); if (/linear-gradient\((90|135)deg/.test(s) || !s.includes("rgb(10, 9, 16)")) throw new Error(s); await p.locator(".side-client").screenshot({ path: `${S}/foto_cliente.png` }); });
  const j = await (await ctxFor(b, "jeff", false)).newPage(); watch(j, "jeff", errs);
  const PK = /linear-gradient\((90|135)deg, rgb\(247, 37, 75\)/;
  for (const [u, n] of [["/coach", "inicio"], [`/coach/clientes/${CA}`, "ficha"], [`/coach/clientes/${CA}?tab=Entrenamiento`, "entreno"], ["/coach/agenda", "agenda"], ["/coach/mensajes", "mensajes"], ["/coach/catalogo/ejercicios", "ejercicios"], ["/coach/catalogo/rutinas", "rutinas"], ["/coach/material", "material"]])
    await step(`Yeff en computador, ${n}: sin botones ni círculos rosados`, async () => { await j.goto(U + u, { waitUntil: "networkidle" }); await j.waitForTimeout(900); await j.screenshot({ path: `${S}/pc_${n}.png` });
      const bad = await j.evaluate((s) => { const re = new RegExp(s); return [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width >= 24 && r.height >= 24 && re.test(getComputedStyle(e).backgroundImage); }).map((e) => e.className.toString().slice(0, 40)); }, PK.source); if (bad.length) throw new Error([...new Set(bad)].join(" | ")); });
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
