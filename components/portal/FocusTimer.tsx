"use client";
// 22-dic (0068, pedido de Cristian): ejercicios por tiempo (plancha, saltar cuerda, escaleras…). "Que oprima iniciar, que tenga
// 5 segundos para prepararse y que le cronometre el tiempo que eligió el entrenador. Que se vea desde lejos, por si deja el celular
// en el suelo." Pantalla completa, solo el reloj: números enormes dentro de un anillo, el nombre del ejercicio y la serie.
//  - TimedFocus: hace las series que faltan seguidas, sin tocar nada: Prepárate 5 → trabajo → descanso → Prepárate 5 → …
//    Cada serie terminada se guarda sola. Dentro de una biserie hace una sola serie (lo que sigue lo decide la biserie).
//  El descanso entre series normales NO usa esta pantalla (23-dic): va en el panel de abajo (RestTimer), para no confundirlos.
// Los tiempos se calculan con la hora de fin: si la pantalla se bloquea un momento, al volver el reloj sigue bien. Mientras está
// abierta se pide mantener la pantalla encendida (si el teléfono lo permite).
import { useEffect, useRef, useState } from "react";
import { ToBody, useOverlay } from "@/components/ui/Overlay";
import { Icon } from "@/components/ui/Icon";
import { ExPic } from "@/components/ExPic";
import { beep, primeSound, tick } from "./WorkoutExtras";
import { useWakeLock } from "@/lib/wakelock";
import { clockText, durText } from "@/lib/duration";

const fmt = clockText;
export const PREP = 5;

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
        {phase === "end" ? <span className="fx-num fx-ok"><Icon name="check" size={64} stroke={2.6} /></span> : <span className={`fx-num${left >= 3600 ? " xl" : left >= 60 ? " long" : ""}`}>{fmt(Math.max(0, left))}</span>}
        {phase === "work" && <span className="fx-unit">{left >= 3600 ? "horas" : left >= 60 ? "minutos" : "segundos"}</span>}
      </div>
    </div>
  );
}

// saved (24-dic): series que ya están guardadas. El cronómetro se las salta; antes las repetía y les cambiaba el tiempo.
export function TimedFocus({ name, image, work, rest, sets, startSet, single, saved, onSet, onClose }: {
  name: string; image?: string | null; work: number; rest: number | null; sets: number; startSet: number; single?: boolean; saved: number[];
  onSet: (setNumber: number, seconds: number) => void; onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useOverlay(closeRef); useWakeLock();
  const [st, setSt] = useState(() => ({ phase: "prep" as Phase, set: startSet, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null as number | null }));
  const paused = st.pausedLeft != null, now = useNow(!paused && st.phase !== "end");
  const leftMs = Math.min(st.total * 1000, paused ? st.pausedLeft! : st.end - now), left = Math.ceil(leftMs / 1000);
  const nextSet = single ? undefined : Array.from({ length: sets }, (_, k) => k + 1).find((n) => n > st.set && !saved.includes(n)), last = nextSet === undefined;
  // Salir a mitad de una serie (24-dic): se pausa y pregunta si guarda lo que lleva. "was": si ya estaba en pausa.
  const [ask, setAsk] = useState<{ was: boolean } | null>(null);
  const closeNow = useRef(onClose); closeNow.current = onClose;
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
      onSet(st.set, Math.max(1, Math.round(st.total))); beep(); try { navigator.vibrate?.([220, 120, 220]); } catch { /* */ }
      if (last) { setSt({ ...st, phase: "end", total: 1 }); return; }
      if (rest && rest > 0) setSt({ ...st, phase: "rest", end: Date.now() + rest * 1000, total: rest });
      else setSt({ phase: "prep", set: nextSet ?? st.set, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
      return;
    }
    if (st.phase === "rest") setSt({ phase: "prep", set: nextSet ?? st.set, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
  }, [leftMs, paused]); // eslint-disable-line react-hooks/exhaustive-deps
  // Terminado: se cierra solo.
  useEffect(() => { if (st.phase !== "end") return; const t = setTimeout(() => closeNow.current(), 2600); return () => clearTimeout(t); }, [st.phase]);

  const pause = () => setSt(paused ? { ...st, end: Date.now() + st.pausedLeft!, pausedLeft: null } : { ...st, pausedLeft: Math.max(0, st.end - Date.now()) });
  // El total cambia solo lo que de verdad cambió lo que falta (queda mínimo 1 s): así el total siempre es lo entrenado más lo que falta.
  const add = (s: number) => { const cur = paused ? st.pausedLeft! : Math.max(0, st.end - Date.now()), next = Math.max(1000, cur + s * 1000), total = st.total + (next - cur) / 1000;
    setSt(paused ? { ...st, pausedLeft: next, total } : { ...st, end: Date.now() + next, total }); };
  const skip = () => setSt({ ...st, end: Date.now(), pausedLeft: null });   // también en pausa: sigue de una vez
  const elapsed = () => Math.max(1, Math.round(st.total - Math.max(0, leftMs) / 1000));
  const leave = () => { if (st.phase !== "work" || elapsed() < 3) return onClose(); setAsk({ was: paused }); if (!paused) pause(); };
  const stay = () => { if (ask && !ask.was && paused) pause(); setAsk(null); };
  const saveAndLeave = () => { onSet(st.set, elapsed()); onClose(); };
  const esc = useRef(() => {}); esc.current = ask ? stay : leave;
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") esc.current(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  // "Terminar serie": guarda lo que aguantó hasta ahora.
  const finishNow = () => {
    const done = elapsed();
    onSet(st.set, done); beep();
    if (last) { setSt({ ...st, phase: "end", total: 1, pausedLeft: null }); return; }
    if (rest && rest > 0) setSt({ ...st, phase: "rest", end: Date.now() + rest * 1000, total: rest, pausedLeft: null });
    else setSt({ phase: "prep", set: nextSet ?? st.set, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
  };
  const caption = st.phase === "prep" ? `Empieza en ${Math.max(0, left)}` : st.phase === "work" ? `Meta: ${durText(work)}` : st.phase === "rest" ? `Sigue la serie ${nextSet ?? st.set} de ${sets}` : sets > 1 && !single ? "Ejercicio completo" : "Serie guardada";
  return (
    <ToBody>
      <div className={`fx fx-${st.phase}`} role="dialog" aria-modal="true" aria-label={`Cronómetro: ${name}`}>
        <div className="fx-top">
          <ExPic image={image} name={name} size={46} className="fx-pic" fallback={<span className="fx-pic fx-pic-ph"><Icon name="clock" size={18} /></span>} />
          <div className="fx-title"><b>{name}</b><small>{single ? `Serie ${st.set}` : `Serie ${Math.min(st.set, sets)} de ${sets}`}</small></div>
          <button ref={closeRef} type="button" className="fx-x" onClick={ask ? stay : leave} aria-label="Salir del cronómetro"><Icon name="close" size={18} /></button>
        </div>
        <div className="fx-main">
          <Clock phase={st.phase} left={left} total={st.total} paused={paused} />
          <p className="fx-cap" aria-live="polite">{caption}</p>
          {!single && sets > 1 && <div className="fx-sets" aria-hidden="true">{Array.from({ length: sets }, (_, k) => <i key={k} className={saved.includes(k + 1) || k + 1 < st.set || (k + 1 === st.set && (st.phase === "rest" || st.phase === "end")) ? "on" : k + 1 === st.set ? "now" : ""} />)}</div>}
        </div>
        {ask ? (
          <div className="fx-ask" role="alertdialog" aria-label="¿Guardar lo que llevas?">
            <p><b>¿Guardar lo que llevas?</b>{durText(elapsed())} de {durText(work)}</p>
            <button type="button" className="fx-btn fx-primary" onClick={saveAndLeave}>Guardar y salir</button>
            <button type="button" className="fx-btn" onClick={stay}>Seguir con la serie</button>
            <button type="button" className="fx-btn fx-plain" onClick={onClose}>Salir sin guardar</button>
          </div>
        ) : st.phase !== "end" ? (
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
