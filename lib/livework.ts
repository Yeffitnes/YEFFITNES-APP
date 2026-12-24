// 24-dic (pedido de Cristian): lo que el teléfono recuerda del entrenamiento de hoy, por cliente, en localStorage. Nada de esto va a
// la base: si se borra, las series guardadas no se pierden.
//  - Cronómetro en marcha: para retomarlo si la app se cierra a mitad de una serie por tiempo.
//  - Hora de la primera serie y del final: para la duración. La hora de la base no sirve si entrenó sin señal (las series llegan después).
const read = <T,>(k: string): T | null => { try { return JSON.parse(localStorage.getItem(k) ?? "null") as T | null; } catch { return null; } };
const write = (k: string, v: unknown) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

export type TimerState = { phase: "prep" | "work" | "rest" | "end"; set: number; end: number; total: number; pausedLeft: number | null };
/** at: última vez que el cronómetro estuvo a la vista. */
export type SavedTimer = { date: string; itemId: string; st: TimerState; at: number };
const TK = (cid: string) => `yf.timer.${cid}`, WK = (cid: string) => `yf.wk.${cid}`;
export const saveTimer = (cid: string, t: SavedTimer | null) => write(TK(cid), t);
export const readTimer = (cid: string) => { const t = read<SavedTimer>(TK(cid)); return t?.st && t.itemId ? t : null; };

const AUTO_MS = 60_000;
export type Resume = { kind: "auto"; st: TimerState } | { kind: "ask"; st: TimerState; at: number } | null;
/** Qué hacer con un cronómetro que quedó abierto. En pausa o cerrado hace menos de 1 minuto: sigue solo. Si pasó más tiempo en una
 *  serie, se pregunta. En la preparación o el descanso no hay nada que perder (las series hechas ya están guardadas). */
export function resumePlan(t: SavedTimer, now = Date.now()): Resume {
  if (t.st.phase === "end") return null;
  if (now - t.at <= AUTO_MS || (t.st.phase === "work" && t.st.pausedLeft != null)) return { kind: "auto", st: t.st };
  return t.st.phase === "work" ? { kind: "ask", st: t.st, at: t.at } : null;
}

type Wk = { date: string; start: number; end?: number };
export function markStart(cid: string, date: string) { if (read<Wk>(WK(cid))?.date !== date) write(WK(cid), { date, start: Date.now() }); }
export function markEnd(cid: string, date: string) { const w = read<Wk>(WK(cid)); if (w?.date === date && !w.end) write(WK(cid), { ...w, end: Date.now() }); }
/** Segundos entre la primera serie y "Terminar". Sin dato, o si no es creíble (menos de 1 minuto o más de 5 horas), null. */
export function sessionSecs(cid: string, date: string) { const w = read<Wk>(WK(cid)); if (w?.date !== date || !w.end) return null; const s = Math.round((w.end - w.start) / 1000); return s >= 60 && s <= 18_000 ? s : null; }
