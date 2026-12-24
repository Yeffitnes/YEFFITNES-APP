// 22-dic (pedido de Cristian): el nombre del programa y el de cada día tienen que verse en el cliente como en el panel del coach,
// grandes y diseñados, nunca cortados. DayTitle es la cabecera de un día de entrenamiento (Hoy y Mi plan): banda negra con brillo
// rojo, el número del día grande, "Día 1 de 3 · Martes", el nombre completo (se parte en varias líneas si es largo) y sus datos.
import type { PlanDay } from "@/lib/queries";
import { DAY_LONG, categoryLabel } from "@/lib/week";

// Orden del día dentro de la semana: el primer día con rutina es el 1.
export function dayIndex(days: PlanDay[], weekday: number) {
  const order = [...days].map((d) => d.weekday).sort((a, b) => a - b);
  return { index: order.indexOf(weekday) + 1, total: order.length };
}
export function dayChips(day: PlanDay) {
  return [`${day.items.length} ejercicio${day.items.length === 1 ? "" : "s"}`, day.minutes ? `${day.minutes} min` : null, categoryLabel(day.category) ?? day.category ?? null].filter(Boolean) as string[];
}
/** El día para la cabecera del vídeo de Mi plan (RoutineVideo). */
export type DayHead = { day: PlanDay; index: number; total: number; isToday: boolean; done: boolean };
export function DayTitle({ program, day, index, total, isToday, done }: { program?: string | null; day: PlanDay; index: number; total: number; isToday?: boolean; done?: boolean }) {
  return (
    <header className="dtl">
      {(program || isToday) && <div className="dtl-top">
        {program && <span className="dtl-prog">{program}</span>}
        {isToday && <span className={`dtl-live${done ? " done" : ""}`}><i />{done ? "Hecho hoy" : "Hoy"}</span>}
      </div>}
      <div className="dtl-row">
        {index > 0 && <span className="dtl-num" aria-hidden="true">{String(index).padStart(2, "0")}</span>}
        <div className="dtl-txt">
          <div className="dtl-eyebrow">{index > 0 ? `Día ${index} de ${total} · ` : ""}{DAY_LONG[day.weekday - 1]}</div>
          <h2 className="dtl-name">{day.name}</h2>
        </div>
      </div>
      <div className="dtl-chips">{dayChips(day).map((c) => <span key={c}>{c}</span>)}</div>
    </header>
  );
}
