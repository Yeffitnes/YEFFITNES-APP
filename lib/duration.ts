// 23-dic (pedido de Cristian): el tiempo de un ejercicio se pone en minutos o en segundos (cardio de 30 min o 1 hora, plancha de
// 45 s). En la base siempre se guarda en segundos; esto lo muestra bonito. Máximo 4 horas (0070).
export const MAX_SECONDS = 14400, MIN_SECONDS = 5;
/** "45 s", "30 min", "1:30 min", "1 h", "1 h 15 min". */
export function durText(s: number) {
  if (s < 60) return `${s} s`;
  if (s >= 3600 && s % 60 === 0) { const h = Math.floor(s / 3600), m = (s % 3600) / 60; return m ? `${h} h ${m} min` : `${h} h`; }
  return s % 60 === 0 ? `${s / 60} min` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} min`;
}
/** Total acumulado, redondeado a minutos: "45 s", "13 min", "1 h 5 min". */
export function totalText(s: number) {
  if (s < 60) return `${Math.round(s)} s`;
  const m = Math.round(s / 60), h = Math.floor(m / 60); return !h ? `${m} min` : m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}
/** Reloj: "45", "1:30", "1:00:00". */
export function clockText(s: number) {
  const v = Math.max(0, s);
  if (v >= 3600) return `${Math.floor(v / 3600)}:${String(Math.floor((v % 3600) / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
  return v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}` : String(v);
}
export const unitFor = (s: number | null | undefined): "min" | "s" => (s != null && s >= 60 && s % 60 === 0 ? "min" : "s");
