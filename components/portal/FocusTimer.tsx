"use client";
// 22-dic (0068, pedido de Cristian): ejercicios por tiempo (plancha, saltar cuerda, escaleras…). "Que oprima iniciar, que tenga
// 5 segundos para prepararse y que le cronometre el tiempo que eligió el entrenador. Que se vea desde lejos, por si deja el celular
// en el suelo." Pantalla completa, solo el reloj: números enormes dentro de un anillo, el nombre del ejercicio y la serie.
//  - TimedFocus: hace las series que faltan seguidas, sin tocar nada: Prepárate 5 → trabajo → descanso → Prepárate 5 → …
//    Cada serie terminada se guarda sola. Dentro de una biserie hace una sola serie (lo que sigue lo decide la biserie).
//  - RestFocus: el descanso normal (el de la barra) en grande, con −15, +15 y Saltar.
// Los tiempos se calculan con la hora de fin: si la pantalla se bloquea un momento, al volver el reloj sigue bien. Mientras está
// abierta se pide mantener la pantalla encendida (si el teléfono lo permite).
import { useEffect, useRef, useState } from "react";
import { ToBody, useOverlay } from "@/components/ui/Overlay";
import { Icon } from "@/components/ui/Icon";
import { ExPic } from "@/components/ExPic";
import { beep, primeSound, tick, type Rest } from "./WorkoutExtras";

const fmt = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s));
export const PREP = 5;

function useWakeLock() {
  useEffect(() => {
    let lock: { release: () => Promise<void> } | null = null, gone = false;
    const get = async () => { try { const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock; if (wl && !gone && document.visibilityState === "visible") lock = await wl.request("screen"); } catch { /* sin permiso */ } };
    const vis = () => { if (document.visibilityState === "visible") void get(); };
    void get(); document.addEventListener("visibilitychange", vis);
    return () => { gone = true; document.removeEventListener("visibilitychange", vis); void lock?.release().catch(() => {}); };
  }, []);
}
function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!on) return; setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(t); }, [on]);
  return now;
}

type Phase = "prep" | "work" | "rest" | "end";
function Clock({ phase, left, total, paused }: { phase: Phase; left: number; total: number; paused: boolean }) {
  const R = 46, C = 2 * Math.PI * R, pct = total > 0 ? Math.max(0, Math.min(1, left / total)) : 0;
  const label = phase === "prep" ? "Prepárate" : phase === "work" ? (paused ? "En pausa" : "¡Dale!") : phase === "rest" ? (paused ? "En pausa" : "Descanso") : "¡Listo!";
  return (
    <div className={`fx-clock ${phase}${paused ? " paused" : ""}`} role="timer" aria-live="off">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={R} className="fx-ring-bg" />
        <circle cx="50" cy="50" r={R} className="fx-ring-glow" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 50 50)" />
        <circle cx="50" cy="50" r={R} className="fx-ring" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 50 50)" />
      </svg>
      <div className="fx-digits">
        <span className="fx-label">{label}</span>
        {phase === "end" ? <span className="fx-num fx-ok"><Icon name="check" size={64} stroke={2.6} /></span> : <span className={`fx-num${left >= 60 ? " long" : ""}`}>{fmt(Math.max(0, left))}</span>}
        {phase === "work" && <span className="fx-unit">{left >= 60 ? "min" : "segundos"}</span>}
      </div>
    </div>
  );
}

export function TimedFocus({ name, image, work, rest, sets, startSet, single, onSet, onClose }: {
  name: string; image?: string | null; work: number; rest: number | null; sets: number; startSet: number; single?: boolean;
  onSet: (setNumber: number, seconds: number) => void; onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useOverlay(closeRef); useWakeLock();
  const [st, setSt] = useState(() => ({ phase: "prep" as Phase, set: startSet, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null as number | null }));
  const paused = st.pausedLeft != null, now = useNow(!paused && st.phase !== "end");
  const leftMs = paused ? st.pausedLeft! : st.end - now, left = Math.ceil(leftMs / 1000), last = st.set >= sets || !!single;
  const lastTick = useRef<string>("");
  useEffect(() => { primeSound(); }, []);
  // Sonidos: 3-2-1 al prepararse y al final de cada serie; un toque largo al arrancar.
  useEffect(() => {
    if (paused || st.phase === "end") return;
    const k = `${st.phase}:${st.set}:${left}`;
    if (lastTick.current === k) return; lastTick.current = k;
    if ((st.phase === "prep" || st.phase === "work" || st.phase === "rest") && left >= 1 && left <= 3) tick();
  }, [left, st.phase, st.set, paused]);
  // Paso de fase cuando llega a cero.
  useEffect(() => {
    if (paused || st.phase === "end" || leftMs > 0) return;
    if (st.phase === "prep") { tick(true); try { navigator.vibrate?.(250); } catch { /* */ } setSt({ ...st, phase: "work", end: Date.now() + work * 1000, total: work }); return; }
    if (st.phase === "work") {
      onSet(st.set, st.total); beep(); try { navigator.vibrate?.([220, 120, 220]); } catch { /* */ }
      if (last) { setSt({ ...st, phase: "end", total: 1 }); return; }
      if (rest && rest > 0) setSt({ ...st, phase: "rest", end: Date.now() + rest * 1000, total: rest });
      else setSt({ phase: "prep", set: st.set + 1, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
      return;
    }
    if (st.phase === "rest") setSt({ phase: "prep", set: st.set + 1, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
  }, [leftMs, paused]); // eslint-disable-line react-hooks/exhaustive-deps
  // Terminado: se cierra solo.
  useEffect(() => { if (st.phase !== "end") return; const t = setTimeout(onClose, 2600); return () => clearTimeout(t); }, [st.phase, onClose]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);

  const pause = () => setSt(paused ? { ...st, end: Date.now() + st.pausedLeft!, pausedLeft: null } : { ...st, pausedLeft: Math.max(0, st.end - Date.now()) });
  const add = (s: number) => setSt(paused ? { ...st, pausedLeft: Math.max(1000, st.pausedLeft! + s * 1000), total: Math.max(1, st.total + s) } : { ...st, end: Math.max(Date.now() + 1000, st.end + s * 1000), total: Math.max(1, st.total + s) });
  const skip = () => setSt(paused ? { ...st, pausedLeft: 0 } : { ...st, end: Date.now() });
  // "Terminar serie": guarda lo que aguantó hasta ahora.
  const finishNow = () => {
    const done = Math.max(1, st.total - Math.max(0, Math.ceil(leftMs / 1000)));
    onSet(st.set, done); beep();
    if (last) { setSt({ ...st, phase: "end", total: 1, pausedLeft: null }); return; }
    if (rest && rest > 0) setSt({ ...st, phase: "rest", end: Date.now() + rest * 1000, total: rest, pausedLeft: null });
    else setSt({ phase: "prep", set: st.set + 1, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
  };
  const caption = st.phase === "prep" ? `Empieza en ${Math.max(0, left)}` : st.phase === "work" ? `Meta: ${fmt(work)}${work >= 60 ? " min" : " s"}` : st.phase === "rest" ? `Sigue la serie ${st.set + 1} de ${sets}` : sets > 1 && !single ? "Ejercicio completo" : "Serie guardada";
  return (
    <ToBody>
      <div className={`fx fx-${st.phase}`} role="dialog" aria-modal="true" aria-label={`Cronómetro: ${name}`}>
        <div className="fx-top">
          <ExPic image={image} name={name} size={46} className="fx-pic" fallback={<span className="fx-pic fx-pic-ph"><Icon name="clock" size={18} /></span>} />
          <div className="fx-title"><b>{name}</b><small>{single ? `Serie ${st.set}` : `Serie ${Math.min(st.set, sets)} de ${sets}`}</small></div>
          <button ref={closeRef} type="button" className="fx-x" onClick={onClose} aria-label="Salir del cronómetro"><Icon name="close" size={18} /></button>
        </div>
        <div className="fx-main">
          <Clock phase={st.phase} left={left} total={st.total} paused={paused} />
          <p className="fx-cap" aria-live="polite">{caption}</p>
          {!single && sets > 1 && <div className="fx-sets" aria-hidden="true">{Array.from({ length: sets }, (_, k) => <i key={k} className={k + 1 < st.set || (k + 1 === st.set && (st.phase === "rest" || st.phase === "end")) ? "on" : k + 1 === st.set ? "now" : ""} />)}</div>}
        </div>
        {st.phase !== "end" ? (
          <div className="fx-acts">
            {st.phase === "prep" ? <button type="button" className="fx-btn" onClick={skip}>Empezar ya</button> : <button type="button" className="fx-btn" onClick={() => add(-10)} aria-label="Quitar 10 segundos">−10 s</button>}
            <button type="button" className="fx-btn fx-primary" onClick={pause} aria-label={paused ? "Seguir" : "Pausar"}>{paused ? "Seguir" : "Pausa"}</button>
            {st.phase === "work" ? <button type="button" className="fx-btn" onClick={finishNow}>Terminar</button> : st.phase === "rest" ? <button type="button" className="fx-btn" onClick={skip}>Saltar</button> : <button type="button" className="fx-btn" onClick={() => add(10)} aria-label="10 segundos más para prepararme">+10 s</button>}
          </div>
        ) : <div className="fx-acts"><button type="button" className="fx-btn fx-primary" onClick={onClose}>Cerrar</button></div>}
      </div>
    </ToBody>
  );
}

// El descanso de la barra, en grande. Cambia el mismo descanso (la barra y esta pantalla muestran lo mismo).
export function RestFocus({ rest, onChange, onClose }: { rest: Rest; onChange: (r: Rest | null) => void; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useOverlay(closeRef); useWakeLock();
  const now = useNow(true), left = Math.ceil((rest.end - now) / 1000);
  useEffect(() => { if (left <= 0) { const t = setTimeout(onClose, 1800); return () => clearTimeout(t); } }, [left <= 0]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  const add = (s: number) => onChange({ ...rest, end: Math.max(Date.now() + 1000, rest.end + s * 1000), total: Math.max(1, rest.total + s) });
  return (
    <ToBody>
      <div className="fx fx-rest" role="dialog" aria-modal="true" aria-label="Descanso">
        <div className="fx-top">
          <span className="fx-pic fx-pic-ph"><Icon name="clock" size={18} /></span>
          <div className="fx-title"><b>Descanso</b><small>{rest.label}</small></div>
          <button ref={closeRef} type="button" className="fx-x" onClick={onClose} aria-label="Volver a la rutina"><Icon name="close" size={18} /></button>
        </div>
        <div className="fx-main">
          <Clock phase={left > 0 ? "rest" : "end"} left={left} total={rest.total} paused={false} />
          <p className="fx-cap" aria-live="polite">{left > 0 ? "Respira. La siguiente serie te espera." : "¡A la siguiente serie!"}</p>
        </div>
        <div className="fx-acts">
          <button type="button" className="fx-btn" onClick={() => add(-15)} aria-label="Quitar 15 segundos">−15 s</button>
          <button type="button" className="fx-btn fx-primary" onClick={() => { onChange(null); onClose(); }}>Saltar</button>
          <button type="button" className="fx-btn" onClick={() => add(15)} aria-label="15 segundos más">+15 s</button>
        </div>
      </div>
    </ToBody>
  );
}
