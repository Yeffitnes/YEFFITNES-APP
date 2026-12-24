"use client";
// 23-dic: tiempo de un ejercicio por tiempo, en minutos o segundos (se guarda en segundos). Un número y al lado un botón "min"/"s"
// que cambia la unidad (convierte el número: 30 s ↔ 0.5 min).
// onCommit se llama al salir del campo o al cambiar la unidad (así sirve para los campos que guardan al soltar, como la ficha).
import { useEffect, useState } from "react";
import { MAX_SECONDS, MIN_SECONDS, unitFor } from "@/lib/duration";

export function DurationInput({ seconds, onCommit, label, live }: { seconds: number | null; onCommit: (s: number) => void; label: string; live?: boolean }) {
  const [unit, setUnit] = useState<"min" | "s">(unitFor(seconds));
  const show = (s: number | null, u: "min" | "s") => (s == null || !s ? "" : u === "min" ? String(Math.round((s / 60) * 100) / 100) : String(s));
  const [txt, setTxt] = useState(show(seconds, unitFor(seconds)));
  useEffect(() => { setTxt(show(seconds, unit)); }, [seconds]); // eslint-disable-line react-hooks/exhaustive-deps
  const toSec = (t: string, u: "min" | "s") => { const n = Number(t.replace(",", ".")); return Number.isFinite(n) && n > 0 ? Math.round(u === "min" ? n * 60 : n) : 0; };
  const commit = (t = txt, u = unit) => { const s = toSec(t, u); if (s >= MIN_SECONDS && s <= MAX_SECONDS) { if (s !== seconds) onCommit(s); } else setTxt(show(seconds, u)); };
  const swap = (u: "min" | "s") => { if (u === unit) return; const s = toSec(txt, unit) || seconds || 0; setUnit(u); setTxt(show(s, u)); if (s >= MIN_SECONDS && s <= MAX_SECONDS && s !== seconds) onCommit(s); };
  return (
    <span className="dur">
      <input aria-label={label} type="text" inputMode="decimal" value={txt}
        onChange={(e) => { const t = e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6); setTxt(t); if (live) { const s = toSec(t, unit); if (s >= MIN_SECONDS && s <= MAX_SECONDS) onCommit(s); } }}
        onBlur={() => commit()} onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
      <button type="button" className="dur-unit" onClick={() => swap(unit === "min" ? "s" : "min")} aria-label={unit === "min" ? `En minutos. Cambiar a segundos` : `En segundos. Cambiar a minutos`} title="Cambiar entre minutos y segundos">{unit}<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true"><path d="M3 4.5l3-3 3 3M3 7.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
    </span>
  );
}
