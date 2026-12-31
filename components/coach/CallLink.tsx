"use client";
// Enlace de las llamadas de Yeff (0073): se pega una vez y sale en la tarjeta de la sesión de cada cliente. En su panel (oscuro) y
// en la Agenda (claro).
import { useState } from "react";
import { callApp, cleanUrl, useCallLink, useSaveCallLink } from "@/lib/call";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
export function CallLinkRow({ light }: { light?: boolean }) {
  const q = useCallLink(), [open, setOpen] = useState(false), url = q.data?.url ?? null;
  if (!q.data?.ready) return null;
  return (
    <>
      <button type="button" className={`cl-row${light ? " light" : ""}${url ? "" : " empty"}`} onClick={() => setOpen(true)}>
        <span className="cl-ic"><Icon name="video" size={16} /></span>
        <span className="cl-txt"><b>{url ? `Tus llamadas: ${callApp(url)}` : "Pon el enlace de tus llamadas"}</b><small>{url ? "Tus clientes entran con un botón 15 min antes" : "Meet, Zoom o el que uses. Tus clientes entrarán con un toque"}</small></span>
        <span className="cl-go">{url ? "Cambiar" : "Poner"}</span>
      </button>
      {open && <CallLinkModal url={url} onClose={() => setOpen(false)} />}
    </>
  );
}
function CallLinkModal({ url, onClose }: { url: string | null; onClose: () => void }) {
  const save = useSaveCallLink(), [v, setV] = useState(url ?? ""), [err, setErr] = useState(""), ok = cleanUrl(v);
  const go = () => { if (!ok) return setErr("Eso no parece un enlace. Cópialo completo desde Meet o Zoom y pégalo aquí."); save.mutate(ok, { onSuccess: onClose }); };
  return (
    <Modal title="Enlace de tus llamadas" sub="Pégalo una sola vez. Usa un enlace fijo: el mismo sirve para todas tus sesiones y solo lo recibe quien tiene sesión contigo." onClose={() => !save.isPending && onClose()}>
      <div className="modal-field"><label htmlFor="call-url">Enlace</label><input id="call-url" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} value={v} placeholder="https://meet.google.com/…" aria-invalid={!!err} aria-describedby={err ? "call-err" : undefined}
        onChange={(e) => { setV(e.target.value); setErr(""); }} onKeyDown={(e) => e.key === "Enter" && go()} /></div>
      {err ? <p id="call-err" role="alert" className="cl-hint err">{err}</p>
        : ok ? <p className="cl-hint"><Icon name="check" size={13} stroke={2.4} /> {callApp(ok)} · <a href={ok} target="_blank" rel="noopener noreferrer">Probarlo</a></p>
        : <p className="cl-hint">En Google Meet: Nueva reunión, “Crear una reunión para más tarde”.</p>}
      <div className="modal-actions">{url ? <button type="button" className="modal-btn ghost" disabled={save.isPending} onClick={() => save.mutate(null, { onSuccess: onClose })}>Quitar</button> : <button type="button" className="modal-btn ghost" onClick={onClose}>Cancelar</button>}
        <button type="button" className="modal-btn primary" disabled={save.isPending || !v.trim() || (ok !== null && ok === url)} onClick={go}>{save.isPending ? "Guardando…" : "Guardar"}</button></div>
    </Modal>
  );
}
