"use client";
// 23-dic (pedido de Cristian): Ajustes del cliente, desde su perfil. Por ahora: cómo se ve el descanso entre series.
// Grande (predeterminado) o pequeño (la barra de antes). Se guarda en este celular.
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useRestView, type RestView } from "@/lib/prefs";

const OPTS: { v: RestView; t: string; d: string }[] = [
  { v: "big", t: "Grande", d: "Un panel abajo con el tiempo enorme, para verlo desde lejos. Recomendado." },
  { v: "small", t: "Pequeño", d: "Una barra delgada abajo. Tocarla lo abre en grande." },
];
export function SettingsButton({ className, label = "Ajustes", role }: { className?: string; label?: string; role?: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className={className} role={role} onClick={() => setOpen(true)}>{label}</button>
    {open && <ClientSettings onClose={() => setOpen(false)} />}
  </>;
}
export function ClientSettings({ onClose }: { onClose: () => void }) {
  const [view, setView] = useRestView();
  return (
    <Modal title="Ajustes" onClose={onClose}>
      <div className="cs-sec">
        <div className="cs-h">Descanso entre series</div>
        <p className="cs-sub">Cómo ves el tiempo de descanso cuando guardas una serie. Los ejercicios por tiempo siempre usan su cronómetro de pantalla completa.</p>
        <div className="cs-opts" role="radiogroup" aria-label="Tamaño del descanso">
          {OPTS.map((o) => (
            <button key={o.v} type="button" role="radio" aria-checked={view === o.v} className={`cs-opt${view === o.v ? " on" : ""}`} onClick={() => setView(o.v)}>
              <span className={`cs-prev ${o.v}`} aria-hidden="true">{o.v === "big" ? <><b>1:30</b><i><u /></i></> : <><i><u /></i><b>1:30</b></>}</span>
              <span className="cs-txt"><b>{o.t}{o.v === "big" && <em>Predeterminado</em>}</b><small>{o.d}</small></span>
              <span className="cs-radio" />
            </button>))}
        </div>
      </div>
      <p className="cs-foot">Se guarda en este celular.</p>
    </Modal>
  );
}
