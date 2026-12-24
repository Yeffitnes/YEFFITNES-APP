"use client";
import { useRef } from "react";
import { MUSCLES, muscleOf } from "@/lib/exmeta";
import { SsIcon, ssName } from "@/components/Superset";
import { DurationInput } from "./DurationInput";
import { durText } from "@/lib/duration";
type Ex = { id: string; name: string; muscle?: string | null; suggSets?: number | null; suggReps?: string | null; suggSeconds?: number | null };
// Al armar una rutina los ejercicios salen agrupados por músculo (28-oct), en el orden estándar.
function groups(exercises: Ex[]) {
  const m = new Map<string, Ex[]>(); exercises.forEach((e) => { const k = muscleOf(e.muscle) ?? "Sin músculo"; m.set(k, [...(m.get(k) ?? []), e]); });
  const order = [...MUSCLES, ...Array.from(m.keys()).filter((k) => !(MUSCLES as readonly string[]).includes(k)).sort()];
  return order.filter((k) => m.has(k)).map((k) => [k, m.get(k)!.sort((a, b) => a.name.localeCompare(b.name))] as const);
}
type Item = { exercise_id: string; sets: number; reps: string; rest_seconds: number | null; superset_next?: boolean; work_seconds?: number | null };
// 22-nov (Yeff): el estándar es 3 series de 15 a 20 repeticiones con 2 minutos de descanso.
const blank = (): Item => ({ exercise_id: "", sets: 3, reps: "15-20", rest_seconds: 120 });
// 15-nov: cada ejercicio en su bloque (ejercicio arriba; series, repeticiones y descanso con su nombre debajo) y flechas para ordenar.
// Antes, en el celular los cuatro campos se amontonaban sin etiqueta y se veía desordenado.
export function RoutineForm({ exercises, items, onChange }: { exercises: Ex[]; items: Item[]; onChange: (i: Item[]) => void }) {
  const rows = items.length ? items : [blank()];
  // Al cambiar entre Repeticiones y Tiempo se recuerda lo que había (24-dic), por si fue un toque por error.
  const was = useRef(new Map<string, { reps?: string; secs?: number }>());
  const swapMode = (i: number, timed: boolean) => {
    const it = rows[i], k = it.exercise_id || `#${i}`, m = was.current.get(k) ?? {};
    was.current.set(k, timed ? { ...m, reps: it.reps } : { ...m, secs: it.work_seconds ?? undefined });
    const s = m.secs ?? 30; set(i, timed ? { work_seconds: s, reps: durText(s) } : { work_seconds: null, reps: m.reps ?? "15-20" });
  };
  // Al elegir un ejercicio, la fila toma lo sugerido en el catálogo (series, repeticiones o tiempo, 0069), solo si el coach aún no
  // cambió los valores (siguen siendo los del estándar o los sugeridos del ejercicio anterior).
  const defaults = (ex?: Ex): Partial<Item> => ex?.suggSeconds ? { sets: ex.suggSets ?? 3, work_seconds: ex.suggSeconds, reps: durText(ex.suggSeconds) } : { sets: ex?.suggSets ?? 3, work_seconds: null, reps: ex?.suggReps ?? "15-20" };
  const pick = (it: Item, id: string): Partial<Item> => {
    const was = defaults(exercises.find((x) => x.id === it.exercise_id)), std = defaults();
    const same = (d: Partial<Item>) => it.sets === d.sets && it.reps === d.reps && (it.work_seconds ?? null) === (d.work_seconds ?? null);
    const ex = exercises.find((x) => x.id === id);
    return { exercise_id: id, ...(ex && (same(was) || same(std)) ? defaults(ex) : {}) };
  };
  // Biseries (0067): "superset_next" une un ejercicio con el de abajo. El último nunca queda unido.
  const out = (n: Item[]) => onChange(n.map((it, k) => (k === n.length - 1 && it.superset_next ? { ...it, superset_next: false } : it)));
  const set = (i: number, p: Partial<Item>) => out(rows.map((it, k) => (k === i ? { ...it, ...p } : it)));
  // Al mover un ejercicio se sueltan sus uniones y la del de arriba: si no, arrastraría una biserie que el coach no armó.
  const move = (i: number, d: -1 | 1) => { const j = i + d; if (j < 0 || j >= rows.length) return; const lo = Math.min(i, j); const n = rows.map((it, k) => (k >= lo - 1 && k <= lo + 1 ? { ...it, superset_next: false } : it)); [n[i], n[j]] = [n[j], n[i]]; out(n); };
  // Al quitar el último de un grupo, el de arriba deja de apuntar al que sigue (si no, se uniría con otro ejercicio).
  const remove = (i: number) => out(rows.filter((_, k) => k !== i).map((it, k) => (k === i - 1 && !rows[i].superset_next ? { ...it, superset_next: false } : it)));
  const inGroup = (i: number) => !!rows[i]?.superset_next || !!rows[i - 1]?.superset_next;
  const groupSize = (i: number) => { let a = i; while (a > 0 && rows[a - 1].superset_next) a--; let b = i; while (rows[b]?.superset_next) b++; return b - a + 1; };
  return (
    <div style={{ marginTop: 18 }}>
      <div className="card-tag" style={{ marginBottom: 10 }}>Ejercicios de la rutina</div>
      {rows.map((it, i) => (
        <div key={i}>
        <div className={`rf-item${inGroup(i) ? " rf-ss" : ""}${rows[i - 1]?.superset_next ? " rf-ss-in" : ""}${it.superset_next ? " rf-ss-out" : ""}`}>
          {inGroup(i) && !rows[i - 1]?.superset_next && <div className="rf-ss-tag"><span className="bis-tag"><SsIcon />{ssName(groupSize(i))}</span><small>Se alternan, una serie de cada uno; el descanso va al final de la ronda.</small></div>}
          <div className="rf-top">
            <span className="rf-num">{i + 1}</span>
            <select aria-label={`Ejercicio ${i + 1}`} value={it.exercise_id} onChange={(e) => set(i, pick(it, e.target.value))}>
              <option value="">Elige un ejercicio…</option>{groups(exercises).map(([g, list]) => <optgroup key={g} label={g}>{list.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>)}
            </select>
            {/* 24-dic: subir/bajar/quitar van arriba, al lado del ejercicio (en el celular le quitaban espacio al tiempo). */}
            <div className="rf-tools">
              <button type="button" aria-label={`Subir el ejercicio ${i + 1}`} disabled={i === 0} onClick={() => move(i, -1)} title="Subir (cambia el orden)">↑</button>
              <button type="button" aria-label={`Bajar el ejercicio ${i + 1}`} disabled={i === rows.length - 1} onClick={() => move(i, 1)} title="Bajar (cambia el orden)">↓</button>
              <button type="button" aria-label={`Quitar el ejercicio ${i + 1}`} disabled={rows.length === 1} onClick={() => remove(i)} title="Quitar de la rutina">×</button>
            </div>
          </div>
          <CountMode n={i + 1} timed={it.work_seconds != null} onChange={(t) => swapMode(i, t)} />
          <div className="rf-grid rf-grid3">
            <label>Series<input aria-label={`Series del ejercicio ${i + 1}`} type="number" inputMode="numeric" min={1} max={20} value={it.sets} onChange={(e) => set(i, { sets: Number(e.target.value) })} /></label>
            {it.work_seconds != null
              ? <label>Tiempo<DurationInput live label={`Tiempo por serie del ejercicio ${i + 1}`} seconds={it.work_seconds || null} onCommit={(v) => set(i, { work_seconds: v, reps: durText(v) })} /></label>
              : <label>Reps<input aria-label={`Repeticiones del ejercicio ${i + 1}`} value={it.reps} maxLength={15} onChange={(e) => set(i, { reps: e.target.value })} title="Un número (10) o un rango (8-12)." /></label>}
            {it.superset_next
              ? <label>Desc. (s)<input aria-label={`Descanso del ejercicio ${i + 1}: sin descanso, pasa al siguiente de la biserie`} value="0" disabled title="En la biserie se pasa directo al siguiente; el descanso es el del último." /></label>
              : <label>{inGroup(i) ? "Desc. ronda (s)" : "Desc. (s)"}<input aria-label={`Descanso del ejercicio ${i + 1} en segundos`} type="number" inputMode="numeric" min={0} value={it.rest_seconds ?? ""} onChange={(e) => set(i, { rest_seconds: e.target.value === "" ? null : Number(e.target.value) })} /></label>}
          </div>
        </div>
          {i < rows.length - 1 && (
            <button type="button" className={`rf-link${it.superset_next ? " on" : ""}`} aria-pressed={!!it.superset_next} onClick={() => set(i, { superset_next: !it.superset_next })}
              aria-label={it.superset_next ? `Separar el ejercicio ${i + 1} del ${i + 2}` : `Unir el ejercicio ${i + 1} con el ${i + 2} en biserie`}>
              <SsIcon size={13} />{it.superset_next ? "Separar" : "Unir con el de abajo (biserie)"}
            </button>)}
        </div>))}
      <button type="button" className="ghost-btn" style={{ marginTop: 4 }} onClick={() => onChange([...rows, blank()])}>+ Agregar ejercicio</button>
      <p className="modal-cap-hint">En repeticiones puedes escribir un rango (8-12): si el cliente pasa de 12, la app le sugiere subir el peso y a ti te lo recomienda.</p>
      <p className="modal-cap-hint">Biserie: toca “Unir con el de abajo” entre dos ejercicios (por ejemplo, press plano y tríceps). El cliente hace una serie de cada uno seguidas y descansa al terminar la ronda. Puedes unir un tercero para una triserie.</p>
    </div>
  );
}

// 0068: cada ejercicio se cuenta por repeticiones (con peso) o por tiempo (plancha, saltar cuerda, escaleras…). Por tiempo, al
// cliente le sale un cronómetro con cuenta regresiva para prepararse.
export function CountMode({ n, timed, onChange }: { n: number; timed: boolean; onChange: (timed: boolean) => void }) {
  return (
    <div className="rf-mode" role="radiogroup" aria-label={`Cómo se cuenta el ejercicio ${n}`}>
      <span>Se cuenta por</span>
      <button type="button" role="radio" aria-checked={!timed} className={!timed ? "on" : ""} onClick={() => timed && onChange(false)}>Repeticiones</button>
      <button type="button" role="radio" aria-checked={timed} className={timed ? "on" : ""} onClick={() => !timed && onChange(true)}><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></svg>Tiempo</button>
    </div>
  );
}
