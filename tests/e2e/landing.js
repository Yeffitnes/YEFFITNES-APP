// 31-dic: la landing carga sin errores ni desbordes en celular y computador, el celular interactivo cambia de pantalla y avanza,
// todos los botones de contacto van a WhatsApp y no promete cantidades de ejercicios (el catálogo de Yeff cambia).
const { chromium } = require("./lib.js"); const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
(async () => { const b = await chromium.launch(), errs = [];
  for (const [tag, w, h, m] of [["cel", 390, 844, true], ["pc", 1280, 860, false]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: m, hasTouch: m, locale: "es-CO" })).newPage();
    p.on("console", (e) => e.type() === "error" && errs.push(e.text())); p.on("response", (r) => r.status() >= 400 && errs.push(`${r.status()} ${r.url()}`));
    await step(`[${tag}] carga completa, sin desborde y sin cantidades de ejercicios`, async () => {
      await p.goto(`${U}/landing`, { waitUntil: "networkidle" }); await p.waitForTimeout(1200); await p.screenshot({ path: `${S}/landing_${tag}.png` });
      const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); }
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) throw new Error(`desborda ${over}px`);
      if (/\d+ ejercicios, cada uno/.test(await p.innerText("body"))) throw new Error("promete una cantidad de ejercicios");
      const broken = await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src)); if (broken.length) throw new Error(`imágenes rotas: ${broken}`);
    });
    await step(`[${tag}] todos los contactos van a WhatsApp`, async () => { const l = await p.locator("a[target=_blank]").evaluateAll((a) => a.map((x) => x.href)); if (l.length < 5 || l.some((x) => !x.startsWith("https://wa.me/"))) throw new Error(l.join(" ")); return `${l.length} botones`; });
    await step(`[${tag}] el celular interactivo cambia de pantalla y avanza`, async () => {
      const app = p.locator("#app"), src = () => app.locator("img[src*='/landing/shots/']").first().getAttribute("src");
      await app.getByText("Agenda", { exact: true }).last().click(); await p.waitForTimeout(900); if (!/agenda/.test(await src())) throw new Error(await src());
      await app.getByText("Hoy", { exact: true }).last().click(); await p.waitForTimeout(900); await app.getByRole("button", { name: "Siguiente" }).click(); await p.waitForTimeout(1200);
      if (!/Tu sesión, lo primero/.test(await app.innerText())) throw new Error("no avanzó a la sesión"); await app.screenshot({ path: `${S}/landing_app_${tag}.png` });
    });
  }
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
