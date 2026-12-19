// Biseries (0067, 18-dic, pedido de Cristian). Un ejercicio con "superset" va junto con el siguiente: dos seguidos son una biserie,
// tres una triserie. El cliente hace 1 serie de cada uno sin pausa y descansa al terminar la ronda (el descanso es el del último).
// Lo usan Hoy, Mi plan, la ficha del cliente (coach) y las rutinas del catálogo, para que se vea igual en todas partes.
import type { ReactNode } from "react";

export type SsBlock<T> = { start: number; items: T[] };
export function ssBlocks<T extends { superset?: boolean | null }>(items: T[]): SsBlock<T>[] {
  const out: SsBlock<T>[] = [];
  items.forEach((it, k) => {
    const prev = k > 0 ? items[k - 1] : null;
    if (prev?.superset && out.length) out[out.length - 1].items.push(it);
    else out.push({ start: k, items: [it] });
  });
  return out;
}
export const ssName = (n: number) => (n === 2 ? "Biserie" : n === 3 ? "Triserie" : `Circuito de ${n}`);
export const ssLetter = (k: number) => String.fromCharCode(65 + k);
export const restText = (s: number | null | undefined) => (!s ? null : s >= 60 && s % 60 === 0 ? `${s / 60} min` : `${s} s`);

// Explicación corta para el cliente: qué alterna, cuántas rondas y cuándo descansa.
export function ssHow(items: { name: string; sets: number; rest: number | null }[]) {
  const n = items.length, rounds = Math.max(...items.map((i) => i.sets)), rest = restText(items[n - 1].rest);
  const order = items.map((_, k) => ssLetter(k)).join(" y ").replace(/ y (?=.* y )/g, ", ");
  return `Haz 1 serie de ${order} seguidas, sin pausa${rest ? `; descansa ${rest} al terminar` : ""}. ${rounds} ronda${rounds === 1 ? "" : "s"}.`;
}

export function SsGroup({ items, compact, children }: { items: { name: string; sets: number; rest: number | null }[]; compact?: boolean; children: ReactNode }) {
  return (
    <div className={`bis-group${compact ? " compact" : ""}`} role="group" aria-label={`${ssName(items.length)}: ${items.map((i) => i.name).join(" + ")}`}>
      <div className="bis-head"><span className="bis-tag"><SsIcon />{ssName(items.length)}</span>{!compact && <span className="bis-how">{ssHow(items)}</span>}</div>
      {children}
    </div>
  );
}
export const SsLetter = ({ k }: { k: number }) => <span className="bis-letter" aria-hidden="true">{ssLetter(k)}</span>;
// Dos flechas que se cruzan: "alternar".
export const SsIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h13l-3-3M20 17H7l3 3" />
  </svg>
);
