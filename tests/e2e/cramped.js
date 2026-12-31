// 18-dic: escáner de botones y enlaces cuyo texto no cabe (se corta o queda corrido) en celulares de 360 y 390 px, en las pantallas
// principales del coach y del cliente. Nació del botón "Aceptar" de las sugerencias. Base recién creada.
const { chromium, ctxFor } = require("./lib.js");
const U = "http://localhost:3000";
const ROUTES = { jeff: ["/coach", "/coach/revisar", "/coach/clientes", "/coach/agenda", "/coach/catalogo/ejercicios", "/coach/catalogo/rutinas", "/coach/catalogo/programas", "/coach/mensajes", "/coach/pagos", "/coach/contenido"],
  camila: ["/inicio", "/inicio/plan", "/inicio/progreso", "/inicio/agenda", "/inicio/mensajes", "/inicio/material", "/inicio/perfil"] };
(async () => { const b = await chromium.launch(); const out = [];
  const cid = process.env.CLIENT_ID; ROUTES.jeff.push(`/coach/clientes/${cid}`, `/coach/clientes/${cid}?tab=Entrenamiento`, `/coach/clientes/${cid}?tab=Nutrición`, `/coach/clientes/${cid}?tab=Progreso`);
  for (const who of ["jeff", "camila"]) for (const w of [360, 390]) {
    const c = await ctxFor(b, who, true); const p = await c.newPage(); await p.setViewportSize({ width: w, height: 800 });
    for (const r of ROUTES[who]) {
      try { await p.goto(U + r, { waitUntil: "networkidle", timeout: 20000 }); } catch { out.push(`${w} ${r}: no cargó`); continue; }
      await p.waitForTimeout(900);
      await p.evaluate(async () => { for (const d of document.querySelectorAll("details:not([open])")) d.open = true; });
      const bad = await p.evaluate(() => Array.from(document.querySelectorAll("button, a, [role=tab]")).filter((e) => {
        const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none") return false;
        const txt = (e.innerText || "").trim(); if (!txt || txt.length < 2) return false;
        if (s.textOverflow === "ellipsis") return false;   // recortes con "…" a propósito
        return e.scrollWidth > e.clientWidth + 2 && !e.closest(".rv, .coach-nav, .nav, nav, .act-btn") ;
      }).map((e) => `${(e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40)} [${e.className.toString().slice(0, 40)}] ${Math.round(e.getBoundingClientRect().width)}px/${e.scrollWidth}`));
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (bad.length || over > 1) out.push(`${who} ${w} ${r}: ${over > 1 ? `página desborda ${over}px; ` : ""}${[...new Set(bad)].join(" | ")}`);
    }
    await c.close(); }
  console.log(out.length ? out.map((x) => "FAIL " + x).join("\n") : "OK   nada cortado en 360 ni 390 px"); await b.close(); process.exit(out.length ? 1 : 0); })();
