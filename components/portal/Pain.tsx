"use client";
// "Me duele" del cliente (0074): botón y ventana dentro del ejercicio, y la respuesta de Yeff arriba de su plan de hoy.
import { useState } from "react";
import { AREAS, LEVELS, areaName, levelName, useClosePain, useMyPains, useReportPain, type Pain } from "@/lib/pain";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";

export function PainButton({ cid, itemId, exercise, hasAlts }: { cid: string; itemId: string; exercise: string; hasAlts: boolean }) {
  const q = useMyPains(cid), close = useClosePain(cid), [open, setOpen] = useState(false), p = q.data?.find((x) => x.status === "open" && x.itemId === itemId);
  if (!q.data) return null;   // cargando, sin conexión o base sin la 0074
  return (
    <>
      {!p ? <button type="button" className="tech-link pn-open" onClick={() => setOpen(true)}><Icon name="pain" size={14} />Me duele</button>
        : <div className={`pn-strip l${p.level}`} role="status">
            <span className="pn-ic"><Icon name="pain" size={16} /></span>
            <div className="pn-txt"><b>{areaName(p.area)} · molestia {levelName(p.level).toLowerCase()}</b>
              <small>{p.level === 3 ? "Para este ejercicio por hoy. " : p.level === 2 ? "Baja el peso o sáltalo por hoy. " : ""}{hasAlts && p.level > 1 ? "Puedes cambiarlo aquí arriba. " : ""}Yeff ya lo sabe y te va a responder.</small></div>
            <div className="pn-acts"><button type="button" onClick={() => setOpen(true)}>Corregir</button><button type="button" disabled={close.isPending} onClick={() => close.mutate({ id: p.id, how: "cancel" })}>Ya no me duele</button></div>
          </div>}
      {open && <PainModal cid={cid} itemId={itemId} exercise={exercise} prev={p} onClose={() => setOpen(false)} />}
    </>
  );
}

function PainModal({ cid, itemId, exercise, prev, onClose }: { cid: string; itemId: string; exercise: string; prev?: Pain; onClose: () => void }) {
  const send = useReportPain(cid), [area, setArea] = useState(prev?.area ?? ""), [level, setLevel] = useState<number>(prev?.level ?? 0), [note, setNote] = useState(prev?.note ?? "");
  const alarm = area === "pecho" || level === 3;
  return (
    <Modal title="¿Dónde te duele?" sub={`Haciendo ${exercise}. Yeff lo ve al instante y te lo puede cambiar.`} onClose={() => !send.isPending && onClose()}>
      <div className="pn-areas" role="group" aria-label="Zona">{AREAS.map(([k, t]) => <button key={k} type="button" aria-pressed={area === k} onClick={() => setArea(k)}>{t}</button>)}</div>
      <div className="pn-q">¿Qué tanto?</div>
      <div className="pn-levels" role="group" aria-label="Qué tanto">{LEVELS.map(([n, t, s]) => <button key={n} type="button" aria-pressed={level === n} onClick={() => setLevel(n)}><i aria-hidden>{[1, 2, 3].map((k) => <em key={k} className={k <= n ? "on" : ""} />)}</i><b>{t}</b><small>{s}</small></button>)}</div>
      <div className="modal-field"><label htmlFor="pn-note">Cuéntale más (opcional)</label><input id="pn-note" value={note} maxLength={180} autoComplete="off" placeholder="Por ejemplo: al bajar" onChange={(e) => setNote(e.target.value)} /></div>
      {alarm && <p className="pn-alarm" role="note">{area === "pecho" ? "Si te duele el pecho, te falta el aire o te mareas, para ya y busca atención médica de urgencia." : "Para el ejercicio. Si no se te pasa, se hincha o sientes hormigueo, consulta a un médico."}</p>}
      <div className="modal-actions"><button type="button" className="modal-btn ghost" disabled={send.isPending} onClick={onClose}>Cancelar</button>
        <button type="button" className="modal-btn primary" disabled={!area || !level || send.isPending} onClick={() => send.mutate({ itemId, area, level, note }, { onSuccess: onClose })}>{send.isPending ? "Avisando…" : "Avisarle a Yeff"}</button></div>
    </Modal>
  );
}

/** Respuesta de Yeff (cambio de ejercicio o mensaje): sale antes del plan de hoy hasta tocar "Entendido" o pasar 7 días. */
export function PainNews({ cid }: { cid: string }) {
  const q = useMyPains(cid), close = useClosePain(cid);
  const list = (q.data ?? []).filter((p) => p.status === "resolved" && !p.seen && (p.changedTo || p.coachNote) && Date.now() - new Date(p.resolvedAt ?? p.at).getTime() < 7 * 86_400_000);
  if (!list.length) return null;
  return <>{list.map((p) => (
    <div key={p.id} className="pn-news" role="status">
      <span className="pn-ic"><Icon name={p.changedTo ? "swap" : "message"} size={17} /></span>
      <div className="pn-txt"><b>{p.changedTo ? <>Yeff cambió {p.exercise} por {p.changedTo}</> : <>Yeff te respondió por tu {areaName(p.area).toLowerCase()}</>}</b>
        <small>{p.coachNote ? `"${p.coachNote}"` : "Por la molestia que le contaste. Ya está en tu plan."}</small></div>
      <button type="button" className="pn-ok" disabled={close.isPending} onClick={() => close.mutate({ id: p.id, how: "seen" })}>Entendido</button>
    </div>))}</>;
}
export function usePainOf(cid: string) { const q = useMyPains(cid); return (itemId: string) => q.data?.find((x) => x.status === "open" && x.itemId === itemId); }
