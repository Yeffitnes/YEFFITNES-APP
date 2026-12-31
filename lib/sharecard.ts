"use client";
// Imagen para compartir un logro (31-dic, pedido de Cristian). Se dibuja en el teléfono con canvas: ni los datos ni la foto que
// ponga el cliente se suben a ningún lado. Historia 9:16 (con los bordes que Instagram tapa, libres) y Publicación 4:5.
export type ShareData =
  | { kind: "workout"; title: string; date: string; volume: number; duration: string | null; sets: number; timed: string | null; records: { name: string; weight: number; prev: number }[] }
  | { kind: "record"; exercise: string; weight: number; prev: number | null; reps?: number | null; date: string };
export type ShareFormat = "story" | "post";
export type ShareOpts = { format: ShareFormat; weights: boolean; photo: ImageBitmap | HTMLImageElement | null };
const INK = "#0A0910", NEON = "#F7254B", GOLD = "#CDB170", SOFT = "rgba(255,255,255,.72)";
export const num = (n: number) => (Math.round(n * 100) / 100).toLocaleString("es-CO", { maximumFractionDigits: 2 });

let emblem: Promise<HTMLImageElement | null> | null = null;
const loadEmblem = () => (emblem ??= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { emblem = null; ok(null); }; i.src = "/brand/emblema.webp"; }));
async function fonts() {
  const cs = getComputedStyle(document.body), get = (v: string, d: string) => cs.getPropertyValue(v).trim() || d;
  const f = { display: get("--font-display", "sans-serif"), body: get("--font-body", "sans-serif"), mono: get("--font-mono", "monospace") };
  try { await Promise.all([document.fonts.load(`700 80px ${f.display}`), document.fonts.load(`600 40px ${f.body}`), document.fonts.load(`500 30px ${f.mono}`)]); } catch { /* sigue con la de reserva */ }
  return f;
}
type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };
const spacing = (c: Ctx, px: number) => { if ("letterSpacing" in c) c.letterSpacing = `${px}px`; };
function wrap(c: Ctx, text: string, max: number): string[] {
  const out: string[] = []; let line = "";
  for (const w of text.split(/\s+/)) { const t = line ? `${line} ${w}` : w; if (line && c.measureText(t).width > max) { out.push(line); line = w; } else line = t; }
  if (line) out.push(line); return out;
}
/** El tamaño más grande (de from a to) en el que el texto cabe en `lines` renglones; si ni así, recorta con "…". */
function fit(c: Ctx, text: string, font: (s: number) => string, from: number, to: number, max: number, lines: number, track = -0.03) {
  let s = from, ls: string[] = [];
  for (; ; s -= 4) { c.font = font(s); spacing(c, s * track); ls = wrap(c, text, max); if (s <= to || (ls.length <= lines && ls.every((l) => c.measureText(l).width <= max))) break; }
  if (ls.length > lines) { ls = ls.slice(0, lines); ls[lines - 1] += "…"; }
  ls = ls.map((l) => { if (c.measureText(l).width <= max) return l; let t = l.replace(/…$/, ""); while (t.length > 1 && c.measureText(`${t}…`).width > max) t = t.slice(0, -1); return `${t}…`; });
  return { size: s, lines: ls };
}

export async function drawShare(d: ShareData, o: ShareOpts): Promise<Blob> {
  const W = 1080, H = o.format === "story" ? 1920 : 1350, X = 84, MAX = W - X * 2, top = o.format === "story" ? 230 : 84, bottom = H - (o.format === "story" ? 290 : 84);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d") as Ctx | null; if (!c) throw new Error("no_canvas");
  const [f, em] = await Promise.all([fonts(), loadEmblem()]);
  const disp = (s: number) => `700 ${s}px ${f.display}`, body = (s: number, w = 600) => `${w} ${s}px ${f.body}`, mono = (s: number) => `500 ${s}px ${f.mono}`;
  const glow = (x: number, y: number, r: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  c.textBaseline = "alphabetic"; c.fillStyle = INK; c.fillRect(0, 0, W, H);
  // ---- fondo ----
  if (o.photo) {
    const pw = o.photo.width, ph = o.photo.height, k = Math.max(W / pw, H / ph); c.drawImage(o.photo, (W - pw * k) / 2, (H - ph * k) / 2, pw * k, ph * k);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(10,9,16,.62)"); g.addColorStop(0.24, "rgba(10,9,16,.12)"); g.addColorStop(0.42, "rgba(10,9,16,.3)"); g.addColorStop(0.68, "rgba(10,9,16,.86)"); g.addColorStop(1, "rgba(10,9,16,.96)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    glow(0, H, 900, "rgba(247,37,75,.3)");
  } else {
    glow(0, 0, H * 0.72, "rgba(247,37,75,.5)"); glow(W, H, H * 0.5, "rgba(205,177,112,.16)"); glow(W * 0.95, H * 0.36, 620, "rgba(247,37,75,.2)");
    if (em) { const w = W * 1.02, h = (w * em.height) / em.width; c.save(); c.globalAlpha = 0.13; c.drawImage(em, W - w * 0.8, top + (o.format === "story" ? 150 : 40), w, h); c.restore(); }
  }
  // ---- marca ----
  const eh = 92, ew = em ? (eh * em.width) / em.height : 0; if (em) c.drawImage(em, X, top, ew, eh);
  c.fillStyle = "#fff"; c.font = disp(50); spacing(c, -1.2); c.fillText("Yeffitness", X + ew + (ew ? 24 : 0), top + 50); c.fillStyle = GOLD; c.font = mono(21); spacing(c, 8); c.fillText("TRAINING", X + ew + (ew ? 26 : 0), top + 85); spacing(c, 0);
  // ---- contenido, de abajo hacia arriba ----
  let y = bottom; const line = (yy: number, col = "rgba(255,255,255,.2)") => { c.fillStyle = col; c.fillRect(X, yy, MAX, 2); };
  c.font = body(34); c.fillStyle = SOFT; c.fillText("Entreno con Yeff", X, y); c.textAlign = "right"; c.fillText(d.date, W - X, y); c.textAlign = "left"; y -= 62; line(y); y -= 52;
  const hero = (big: string, unit: string, size: number) => {
    let s = size; const width = () => { c.font = disp(s); spacing(c, -s * 0.03); const a = c.measureText(big).width; c.font = disp(s * 0.3); spacing(c, 0); return a + (unit ? 22 + c.measureText(unit).width : 0); }; while (width() > MAX && s > 90) s -= 6;
    c.font = disp(s); spacing(c, -s * 0.03); const a = c.measureText(big).width, g = c.createLinearGradient(0, y - s * 0.75, 0, y); g.addColorStop(0, "#fff"); g.addColorStop(1, "#ffc4cf"); c.fillStyle = g; c.fillText(big, X - s * 0.03, y);
    if (unit) { c.font = disp(s * 0.3); spacing(c, 0); c.fillStyle = NEON; c.fillText(unit, X + a + 22, y); } spacing(c, 0); y -= s * 0.8;
  };
  const title = (t: string, eyebrow: string, max: number, lines = 3) => {
    const r = fit(c, t, disp, max, 60, MAX, lines); for (const l of [...r.lines].reverse()) { c.font = disp(r.size); spacing(c, -r.size * 0.03); c.fillStyle = "#fff"; c.fillText(l, X, y); y -= r.size * 1.04; }
    y -= 14; c.font = mono(32); spacing(c, 5); c.fillStyle = "#ff6b86"; c.fillText(eyebrow.toUpperCase(), X, y + 6); spacing(c, 0); y -= 40;
  };
  if (d.kind === "record") {
    const sub = [o.weights && d.prev ? `Antes ${num(d.prev)} kg` : null, d.reps ? `${d.reps} repeticiones` : null].filter(Boolean).join("  ·  ");
    if (sub) { c.font = body(42); c.fillStyle = SOFT; c.fillText(sub, X, y); y -= 96; }
    if (o.weights) { hero(num(d.weight), "kg", 330); y -= 34; } else if (d.prev) { hero(`+${num(((d.weight - d.prev) / d.prev) * 100 < 1 ? 1 : Math.round(((d.weight - d.prev) / d.prev) * 100))}%`, "", 330); y -= 34; }
    title(d.exercise, "Récord nuevo", 112);
  } else {
    const recs = d.records.slice(0, 3);
    if (recs.length) {
      for (const r of [...recs].reverse()) {
        const v = o.weights ? `${num(r.weight)} kg` : "Récord"; c.textAlign = "right"; c.font = disp(46); c.fillStyle = "#fff"; c.fillText(v, W - X, y); const vw = c.measureText(v).width; c.textAlign = "left";
        const n = fit(c, r.name, (s) => body(s, 700), 40, 40, MAX - vw - 80, 1, 0); c.font = body(40, 700); c.fillStyle = "#fff"; c.fillText(n.lines[0], X + 46, y);
        c.strokeStyle = NEON; c.lineWidth = 6; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(X + 14, y); c.lineTo(X + 14, y - 28); c.moveTo(X + 2, y - 17); c.lineTo(X + 14, y - 29); c.lineTo(X + 26, y - 17); c.stroke(); y -= 72;
      }
      const more = d.records.length - recs.length; c.font = mono(28); spacing(c, 4); c.fillStyle = "#ff6b86"; c.fillText((d.records.length === 1 ? "Récord nuevo" : `${d.records.length} récords nuevos${more ? ` (y ${more} más)` : ""}`).toUpperCase(), X, y); spacing(c, 0); y -= 52; line(y); y -= 52;
    }
    const all = [o.weights && d.volume > 0 ? { v: num(Math.round(d.volume)), u: "kg", l: "Peso movido" } : null, d.duration ? { v: d.duration, u: "", l: "Duración" } : null, { v: String(d.sets), u: "", l: d.sets === 1 ? "Serie" : "Series" }, d.timed ? { v: d.timed, u: "", l: "Por tiempo" } : null].filter((x): x is { v: string; u: string; l: string } => !!x);
    const [h, ...rest] = all, cols = rest.slice(0, 3);
    if (cols.length) { const cw = MAX / cols.length; cols.forEach((s, i) => { const x = X + cw * i; const r = fit(c, s.v, disp, 74, 40, cw - 24, 1); c.font = disp(r.size); spacing(c, -r.size * 0.03); c.fillStyle = "#fff"; c.fillText(r.lines[0], x, y - 46); spacing(c, 0); c.font = body(32); c.fillStyle = SOFT; c.fillText(s.l, x, y); }); y -= 172; }
    c.font = body(38); c.fillStyle = SOFT; c.fillText(h.l, X, y); y -= 62; hero(h.v, h.u, recs.length > 1 && o.format === "post" ? 170 : 240); y -= 36;
    title(d.title, "Entrenamiento terminado", recs.length > 1 && o.format === "post" ? 84 : 120, recs.length > 1 ? 2 : 3);
  }
  return new Promise((ok, bad) => cv.toBlob((b) => (b ? ok(b) : bad(new Error("no_blob"))), "image/jpeg", 0.93));
}

/** Foto del cliente, derecha (con su orientación) y achicada para que no pese en la memoria del teléfono. */
export async function readPhoto(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try { const i = new Image(); i.src = url; await i.decode(); const k = Math.min(1, 2200 / Math.max(i.naturalWidth, i.naturalHeight)); if (k === 1) return i;
    const cv = document.createElement("canvas"); cv.width = Math.round(i.naturalWidth * k); cv.height = Math.round(i.naturalHeight * k); cv.getContext("2d")!.drawImage(i, 0, 0, cv.width, cv.height);
    const s = new Image(); s.src = cv.toDataURL("image/jpeg", 0.92); await s.decode(); return s;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 10_000); }
}
