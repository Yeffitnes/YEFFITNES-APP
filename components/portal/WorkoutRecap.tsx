"use client";
// 24-dic (pedido de Cristian): el cierre del entrenamiento. Al tocar "Terminar entrenamiento" sale esta pantalla con lo que hizo hoy:
// duración, series, peso movido, tiempo en ejercicios por tiempo y récords. Todo sale de sus series; lo que no hay, no se muestra.
// Se puede volver a abrir desde la tarjeta plegada ("Ver resumen").
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ToBody, useOverlay } from "@/components/ui/Overlay";
import { Icon } from "@/components/ui/Icon";
import { totalText } from "@/lib/duration";
import { kgTxt } from "./WorkoutExtras";
import type { WorkoutLog } from "@/lib/queries";
const ShareCard = dynamic(() => import("./ShareCard").then((m) => m.ShareCard), { ssr: false });

export type RecapData = { sets: number; done: number; total: number; volume: number; lastVolume: number | null; timedSecs: number; duration: number | null; records: { name: string; weight: number; prev: number }[] };
export const volumeOf = (l?: WorkoutLog) => (l?.sets ?? []).reduce((a, s) => a + (s.reps ?? 0) * (s.weight ?? 0), 0);
const kgs = (n: number) => `${Math.round(n).toLocaleString("es-CO")} kg`;

export function WorkoutRecap({ title, effort, data: d, onClose }: { title: string; effort: number | null; data: RecapData; onClose: () => void }) {
  const ref = useRef<HTMLButtonElement>(null); useOverlay(ref);
  const [share, setShare] = useState(false);
  const tiles = [
    d.duration != null && { k: "Duración", v: totalText(d.duration), s: "desde tu primera serie" },
    { k: "Series", v: String(d.sets), s: `${d.done} de ${d.total} ejercicios completos` },
    d.volume > 0 && { k: "Peso movido", v: kgs(d.volume), s: d.lastVolume ? `la última vez: ${kgs(d.lastVolume)}` : "repeticiones × kilos" },
    d.timedSecs > 0 && { k: "Tiempo entrenado", v: totalText(d.timedSecs), s: "en ejercicios por tiempo" },
  ].filter(Boolean) as { k: string; v: string; s: string }[];
  return (
    <ToBody>
      <div className="fx rcp" role="dialog" aria-modal="true" aria-label="Resumen de tu entrenamiento" onKeyDown={(e) => { if (e.key === "Escape") onClose(); }}>
        <div className="rcp-body">
          <div className="rcp-head">
            <span className="rcp-ok" aria-hidden="true"><svg className="fx-check" viewBox="0 0 52 52"><path d="M13 27.5l9 9 18-20" pathLength={1} /></svg></span>
            <div className="rcp-eyebrow">Entrenamiento terminado</div>
            <h2 className="rcp-name">{title}</h2>
            {effort ? <p className="rcp-sub">Esfuerzo {effort}/10</p> : null}
          </div>
          <div className="rcp-grid">{tiles.map((t) => <div key={t.k} className="rcp-tile"><small>{t.k}</small><b>{t.v}</b><span>{t.s}</span></div>)}</div>
          {!!d.records.length && <div className="rcp-recs">
            <div className="rcp-eyebrow">{d.records.length === 1 ? "Récord nuevo" : `${d.records.length} récords nuevos`}</div>
            {d.records.map((r) => <div key={r.name} className="rcp-rec"><Icon name="up" size={15} /><b>{r.name}</b><span>{kgTxt(r.weight)}<small>antes {kgTxt(r.prev)}</small></span></div>)}
          </div>}
        </div>
        <div className="fx-acts shr-two">{d.sets > 0 ? <button type="button" className="fx-btn" onClick={() => setShare(true)}><Icon name="share" size={18} /> Compartir</button> : <span />}<button ref={ref} type="button" className="fx-btn fx-primary" onClick={onClose}>Listo</button></div>
      </div>
      {share && <ShareCard onClose={() => setShare(false)} data={{ kind: "workout", title, date: new Date().toLocaleDateString("es-CO", { day: "numeric", month: "long" }), volume: d.volume, duration: d.duration != null ? totalText(d.duration) : null, sets: d.sets, timed: d.timedSecs > 0 ? totalText(d.timedSecs) : null, records: d.records }} />}
    </ToBody>
  );
}
