// 16-dic: "Tu plan de hoy" es lo primero de Hoy (debajo del saludo): Entrenamiento y Nutrición en dos botones con su estado y la
// tarjeta interactiva de la pestaña elegida. Cambiar de pestaña no pierde lo que estaba abierto. Los avisos van en "Para ti",
// debajo, y una línea arriba dice cuántos hay. #nutricion abre la pestaña de Nutrición. Base recién creada.
const { chromium, ctxFor, watch } = require("./lib.js");
const S = __dirname + "/shots", U = "http://localhost:3000"; let fails = 0;
const step = async (n, fn) => { try { console.log("OK  ", n, (await fn()) ?? ""); } catch (e) { fails++; console.log("FAIL", n, "→", e.message.split("\n")[0].slice(0, 260)); } };
(async () => { const b = await chromium.launch(), errs = [];
  for (const [tag, mobile] of [["cel", true], ["pc", false]]) {
    const p = await (await ctxFor(b, "camila", mobile)).newPage(); watch(p, `camila-${tag}`, errs);
    await step(`[${tag}] el plan de hoy va antes que todo lo demás y se ve sin bajar`, async () => {
      await p.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await p.locator(".tdp").waitFor({ timeout: 8000 }); await p.waitForTimeout(800);
      const order = await p.evaluate(() => { const t = document.querySelector(".tdp"), a = document.querySelector("#para-ti"), r = document.querySelector("#reporte"), g = document.querySelector(".dash-grid");
        return [a, r, g].filter(Boolean).every((x) => (t.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING) > 0); });
      if (!order) throw new Error("hay algo antes del plan de hoy");
      const box = await p.locator(".tdp-tabs").boundingBox(); if (box.y + box.height > (mobile ? 844 : 900)) throw new Error(`los botones quedan abajo (${Math.round(box.y)})`);
      const tabs = await p.locator(".tdp-tab").allInnerTexts(); if (!/Entrenamiento/.test(tabs[0]) || !/Nutrición/.test(tabs[1])) throw new Error(tabs.join(" | "));
      await p.screenshot({ path: `${S}/tdp_${tag}.png` });
      return tabs.map((t) => t.replace(/\n/g, " ")).join(" | ");
    });
    await step(`[${tag}] cambiar a Nutrición y volver no pierde el ejercicio abierto`, async () => {
      const train = p.locator("#tp-panel-train");
      if (await train.locator(".ex-row").count()) { await train.locator(".ex-row").first().click(); await p.waitForTimeout(300); }
      const opened = await train.locator(".ex-panel").count();
      await p.getByRole("tab", { name: /Nutrición/ }).click(); await p.waitForTimeout(300);
      if (!(await p.locator("#tp-panel-food").isVisible()) || (await train.isVisible())) throw new Error("no cambió de pestaña");
      await p.screenshot({ path: `${S}/tdp_nutricion_${tag}.png` });
      await p.getByRole("tab", { name: /Entrenamiento/ }).click(); await p.waitForTimeout(300);
      if ((await train.locator(".ex-panel").count()) !== opened) throw new Error("se cerró el ejercicio al volver");
    });
    await step(`[${tag}] #nutricion abre la pestaña de Nutrición`, async () => {
      await p.goto(`${U}/inicio#nutricion`, { waitUntil: "networkidle" }); await p.waitForTimeout(1500);
      if (!(await p.locator("#tp-panel-food").isVisible())) throw new Error("no abrió Nutrición");
    });
    await step(`[${tag}] avisos: la línea dice cuántos hay y lleva a "Para ti"`, async () => {
      await p.goto(`${U}/inicio`, { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
      const n = await p.locator("#para-ti .qrows > *").count();
      if (!n) { if (await p.locator(".av-bar").count()) throw new Error("línea sin avisos"); return "sin avisos hoy"; }
      const t = await p.locator(".av-bar").innerText(); if (!new RegExp(`${n} aviso`).test(t)) throw new Error(`${t} / ${n}`);
      await p.locator(".av-bar").click(); await p.waitForTimeout(900);
      const top = await p.locator("#para-ti").evaluate((e) => e.getBoundingClientRect().top); if (top > 300 || top < -5) throw new Error(`no llevó a los avisos (${Math.round(top)})`);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 1) throw new Error(`desborda ${over}px`);
      return `${n} avisos`;
    });
  }
  console.log(errs.length ? errs.join("\n") : "Sin errores de consola ni de red"); await b.close(); process.exit(fails || errs.length ? 1 : 0); })();
