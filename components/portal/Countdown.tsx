"use client";
// 24-dic (pedido de Cristian: "que la bolita sea continua, se ve pausado"): el avance de los relojes se dibuja en cada cuadro de la
// pantalla con la hora de fin, no una vez por segundo. Se escribe directo en el elemento (sin volver a dibujar React), así no pesa.
// Cuando cambia de fase o se suman o quitan segundos, llega a la nueva posición en un tercio de segundo, sin saltos.
import { useEffect, useRef } from "react";

const EASE_MS = 350;
/** apply recibe lo que falta, de 1 (recién empieza) a 0 (terminó). end: hora de fin; pausedLeft: ms que faltaban al pausar. */
export function useSmoothLeft(end: number, total: number, pausedLeft: number | null, apply: (left: number) => void) {
  const shown = useRef<number | null>(null), fn = useRef(apply); fn.current = apply;
  useEffect(() => {
    const from = shown.current, t0 = performance.now(); let id = 0;
    const frame = () => {
      const target = total > 0 ? Math.max(0, Math.min(1, (pausedLeft ?? end - Date.now()) / (total * 1000))) : 0;
      const k = from == null ? 1 : Math.min(1, (performance.now() - t0) / EASE_MS), e = 1 - (1 - k) ** 3;
      const v = from == null ? target : from + (target - from) * e;
      shown.current = v; fn.current(v);
      if (k < 1 || (pausedLeft == null && target > 0)) id = requestAnimationFrame(frame);
    };
    frame(); return () => cancelAnimationFrame(id);
  }, [end, total, pausedLeft]);
}

/** Barra que avanza sin saltos. fill: se llena (barra pequeña); si no, se vacía (panel grande). */
export function SmoothBar({ end, total, fill, className }: { end: number; total: number; fill?: boolean; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useSmoothLeft(end, total, null, (left) => { if (ref.current) ref.current.style.width = `${(fill ? 1 - left : left) * 100}%`; });
  return <i ref={ref} className={className} />;
}
