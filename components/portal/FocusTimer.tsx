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
import { useSmoothLeft } from "./Countdown";
import { ExPic } from "@/components/ExPic";
import { beep, chime, primeSound, tick } from "./WorkoutExtras";
import { useWakeLock } from "@/lib/wakelock";
import { clockText, durText, totalText } from "@/lib/duration";
import type { TimerState } from "@/lib/livework";

const fmt = clockText;
export const PREP = 5;

function useNow(on: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (!on) return; setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(t); }, [on]);
  return now;
}

type Phase = "prep" | "work" | "rest" | "end";
const R = 46, C = 2 * Math.PI * R;
// Reloj (24-dic, "hacerlo incluso mucho mejor" sin cambiar la idea que le gustó a Yeff): el anillo se vacía sin saltos, con un punto de
// luz en la punta y marcas finas como un cronómetro de verdad.
function Clock({ phase, end, total, pausedLeft, left, work, alert }: { alert: string | null; phase: Phase; end: number; total: number; pausedLeft: number | null; left: number; work: string }) {
  const paused = pausedLeft != null, over = phase === "end";
  const ring = useRef<SVGCircleElement>(null), glow = useRef<SVGCircleElement>(null), head = useRef<SVGGElement>(null);
  useSmoothLeft(end, total, over ? total * 1000 : pausedLeft, (v) => {
    const off = String(C * (1 - v));
    if (ring.current) ring.current.style.strokeDashoffset = off;
    if (glow.current) glow.current.style.strokeDashoffset = off;
    if (head.current) head.current.setAttribute("transform", `rotate(${v * 360} 50 50)`);
  });
  const label = alert && !paused && phase === "work" ? alert : paused ? "En pausa" : phase === "prep" ? "Prepárate" : phase === "work" ? "¡Dale!" : "Descanso";
  return (
    <div className={`fx-clock ${phase}${paused ? " paused" : ""}${!over && !paused && left <= 3 ? " last" : ""}`} role="timer" aria-live="off">
      <svg className="fx-dial" viewBox="0 0 100 100" aria-hidden="true">
        <defs><linearGradient id="fxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff7f98" /><stop offset=".55" stopColor="#F7254B" /><stop offset="1" stopColor="#c5123a" /></linearGradient></defs>
        <circle cx="50" cy="50" r="40.6" className="fx-ticks" pathLength={60} />
        <circle cx="50" cy="50" r={R} className="fx-ring-bg" />
        <g transform="rotate(-90 50 50)">
          <circle ref={glow} cx="50" cy="50" r={R} className="fx-ring-glow" strokeDasharray={C} />
          <circle ref={ring} cx="50" cy="50" r={R} className="fx-ring" strokeDasharray={C} />
          {!over && <g ref={head} className="fx-head"><circle cx="96" cy="50" r="5" /><circle cx="96" cy="50" r="2.5" /></g>}
        </g>
      </svg>
      {over && <span className="fx-burst" aria-hidden="true" />}
      <div className="fx-digits">
        {over ? <>
          <svg className="fx-check" viewBox="0 0 52 52" aria-hidden="true"><path d="M13 27.5l9 9 18-20" pathLength={1} /></svg>
          <b className="fx-done">¡Listo!</b><span className="fx-done-t">{work}</span>
        </> : <>
          <span className={`fx-label${label === alert ? " alert" : ""}`} aria-live="polite">{label}</span>
          <span className={`fx-num${left >= 3600 ? " xl" : left >= 60 ? " long" : ""}`}>{fmt(Math.max(0, left))}</span>
          {phase === "work" && <span className="fx-unit">{left >= 3600 ? "horas" : left >= 60 ? "minutos" : "segundos"}</span>}
        </>}
      </div>
    </div>
  );
}

// saved (24-dic): series que ya están guardadas. El cronómetro se las salta; antes las repetía y les cambiaba el tiempo.
export function TimedFocus({ name, image, work, rest, sets, startSet, single, resume, onState, done: before, onSet: save, onClose: exit }: {
  name: string; image?: string | null; work: number; rest: number | null; sets: number; startSet: number; single?: boolean; done: { n: number; secs: number }[];
  // resume/onState (24-dic): para retomarlo si la app se cierra a mitad de una serie. onState(null) = ya no hay nada que retomar.
  resume?: TimerState; onState: (s: TimerState | null) => void; onSet: (setNumber: number, seconds: number) => void; onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null), keep = useRef(onState); keep.current = onState;
  const onClose = () => { keep.current(null); exit(); };
  // Lo guardado antes de abrir más lo que se va guardando aquí: para saltarse series y para el total del final.
  const [mine, setMine] = useState<Record<number, number>>(() => Object.fromEntries(before.map((x) => [x.n, x.secs])));
  const saved = Object.keys(mine).map(Number), onSet = (n: number, secs: number) => { setMine((m) => ({ ...m, [n]: secs })); save(n, secs); };
  // iPhone: el fondo de la página también oscuro mientras está abierto, para que la barra de la hora no salga clara encima.
  useEffect(() => { const r = document.documentElement; r.classList.add("fx-open"); return () => r.classList.remove("fx-open"); }, []);
  useOverlay(closeRef); useWakeLock();
  const [st, setSt] = useState<TimerState>(() => resume ?? { phase: "prep", set: startSet, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
  // Se anota al cambiar algo y cada 2 s: así, si la app se cierra, se sabe hasta dónde iba.
  useEffect(() => {
    if (st.phase === "end") { keep.current(null); return; }
    const put = () => keep.current(st); put();
    const t = setInterval(put, 2000); window.addEventListener("pagehide", put);
    return () => { clearInterval(t); window.removeEventListener("pagehide", put); };
  }, [st]);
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
  // Avisos en series largas (24-dic): a la mitad (desde 2 min) y cuando falta 1 minuto (desde 3 min). Una vez por serie; si el reloj
  // salta (volvió de estar bloqueado), no suena un aviso atrasado.
  const [alert, setAlert] = useState<string | null>(null), prevLeft = useRef<number | null>(null), told = useRef(new Set<string>());
  useEffect(() => {
    if (st.phase !== "work") { prevLeft.current = null; return; }
    const was = prevLeft.current; prevLeft.current = left;
    if (paused || was == null || was - left > 12) return;
    const say = (k: string, at: number, txt: string) => { const id = `${st.set}:${k}`; if (was > at && left <= at && !told.current.has(id)) { told.current.add(id); setAlert(txt); chime(); try { navigator.vibrate?.([120, 90, 120]); } catch { /* */ } } };
    if (st.total >= 120) say("half", Math.round(st.total / 2), st.total === 120 ? "Mitad: queda 1 min" : "Vas por la mitad");
    if (st.total >= 180) say("min", 60, "Queda 1 minuto");
  }, [left, st.phase, st.set, st.total, paused]);
  useEffect(() => { if (!alert) return; const t = setTimeout(() => setAlert(null), 5000); return () => clearTimeout(t); }, [alert]);
  // Paso de fase cuando llega a cero.
  useEffect(() => {
    if (paused || st.phase === "end" || leftMs > 0) return;
    if (st.phase === "prep") { tick(true); try { navigator.vibrate?.(250); } catch { /* */ } setSt({ ...st, phase: "work", end: Date.now() + work * 1000, total: work }); return; }
    if (st.phase === "work") {
      onSet(st.set, Math.max(1, Math.round(st.total))); beep(); try { navigator.vibrate?.([220, 120, 220]); } catch { /* */ }
      if (last) { setSt({ ...st, phase: "end", total: 1, pausedLeft: null }); return; }
      if (rest && rest > 0) setSt({ ...st, phase: "rest", end: Date.now() + rest * 1000, total: rest });
      else setSt({ phase: "prep", set: nextSet ?? st.set, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
      return;
    }
    if (st.phase === "rest") setSt({ phase: "prep", set: nextSet ?? st.set, end: Date.now() + PREP * 1000, total: PREP, pausedLeft: null });
  }, [leftMs, paused]); // eslint-disable-line react-hooks/exhaustive-deps
  // Terminado: se cierra solo.
  useEffect(() => { if (st.phase !== "end") return; const t = setTimeout(() => closeNow.current(), 3600); return () => clearTimeout(t); }, [st.phase]);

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
  const caption = st.phase === "prep" ? `Empieza en ${Math.max(0, left)}` : st.phase === "work" ? `Meta: ${durText(work)}` : st.phase === "rest" ? `Sigue la serie ${nextSet ?? st.set} de ${sets}` : single || saved.length < sets ? "Serie guardada" : sets > 1 ? `${sets} series completas` : "Ejercicio completo";
  const totalDone = Object.values(mine).reduce((a, b) => a + b, 0);
  return (
    <ToBody>
      <div className={`fx fx-${st.phase}`} onPointerDown={primeSound} role="dialog" aria-modal="true" aria-label={`Cronómetro: ${name}`}>
        <div className="fx-top">
          <ExPic image={image} name={name} size={46} className="fx-pic" fallback={<span className="fx-pic fx-pic-ph"><Icon name="clock" size={18} /></span>} />
          <div className="fx-title"><b>{name}</b><small>{single ? `Serie ${st.set}` : `Serie ${Math.min(st.set, sets)} de ${sets}`}</small></div>
          <button ref={closeRef} type="button" className="fx-x" onClick={ask ? stay : leave} aria-label="Salir del cronómetro"><Icon name="close" size={18} /></button>
        </div>
        <div className="fx-main">
          <Clock alert={alert} phase={st.phase} end={st.end} total={st.total} pausedLeft={st.pausedLeft} left={left} work={single ? durText(mine[st.set] ?? work) : `${totalText(totalDone)} de trabajo`} />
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
        ) : <div className="fx-acts one"><button type="button" className="fx-btn fx-primary" onClick={onClose}>Seguir con la rutina</button></div>}
      </div>
    </ToBody>
  );
}

// La app se cerró a mitad de una serie y pasó más de un minuto (24-dic). El teléfono no puede saber si siguió entrenando, así que se
// pregunta una sola vez. at: hasta cuándo se sabe que estaba en marcha.
export function ResumeAsk({ name, image, st, at, onGo, onDrop }: { name: string; image?: string | null; st: TimerState; at: number; onGo: (s: TimerState) => void; onDrop: () => void }) {
  const ref = useRef<HTMLButtonElement>(null), now = useNow(true); useOverlay(ref);
  const secs = (t: number) => Math.max(1, Math.min(Math.round(st.total), Math.round(st.total - (st.end - t) / 1000))), had = secs(at), real = secs(now), over = now >= st.end;
  return (
    <ToBody>
      <div className="fx fx-resume" role="dialog" aria-modal="true" aria-label={`Retomar: ${name}`}>
        <div className="fx-top">
          <ExPic image={image} name={name} size={46} className="fx-pic" fallback={<span className="fx-pic fx-pic-ph"><Icon name="clock" size={18} /></span>} />
          <div className="fx-title"><b>{name}</b><small>Serie {st.set}</small></div>
        </div>
        <div className="fx-main"><div className="fxr-txt"><h2>Tu serie quedó a medias</h2><p>La app se cerró cuando llevabas</p><b className="fxr-num">{clockText(had)}</b><p>de {durText(Math.round(st.total))}. ¿Seguiste entrenando?</p></div></div>
        <div className="fx-ask">
          <button ref={ref} type="button" className="fx-btn fx-primary" onClick={() => { primeSound(); onGo(st); }}>{over ? "Sí, completé la serie" : `Sí, ya voy en ${clockText(real)}`}</button>
          <button type="button" className="fx-btn" onClick={() => { primeSound(); onGo({ ...st, pausedLeft: Math.max(1000, st.end - at) }); }}>No, retomar desde {clockText(had)}</button>
          <button type="button" className="fx-btn fx-plain" onClick={onDrop}>Descartar esta serie</button>
        </div>
      </div>
    </ToBody>
  );
}
