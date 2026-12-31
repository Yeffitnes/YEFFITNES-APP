"use client";
import { useState } from "react";
import { useCancelBooking } from "@/lib/queries";
import { Modal } from "@/components/ui/Modal";
import { DAYLONG, dayIdx, hhmm } from "@/lib/dates";
// Jeff cancela la sesión de un cliente (desde la Agenda o desde la ficha del cliente): el horario queda libre otra vez y al cliente
// le llega una notificación y un aviso en su pantalla Hoy, con el motivo si Jeff lo escribe (0041: el motivo queda guardado).
export type CancelTarget = { bookingId: string; clientName: string; startsAt: string };
export function CancelModal({ t, onClose }: { t: CancelTarget; onClose: () => void }) {
  const cancel = useCancelBooking(), [why, setWhy] = useState("");
  const go = () => cancel.mutate({ id: t.bookingId, reason: why }, { onSuccess: () => {
    void fetch("/api/push/booking-cancel", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bookingId: t.bookingId, reason: why }) }).catch(() => {});
    onClose();
  } });
  return (
    <Modal title="Cancelar sesión" sub={`${t.clientName} · ${DAYLONG[dayIdx(new Date(t.startsAt))]} ${new Date(t.startsAt).getDate()} a las ${hhmm(t.startsAt)}. El horario queda libre otra vez y a tu cliente le llega un aviso para que reserve otro.`} onClose={onClose}>
      <div className="modal-field"><label htmlFor="cw">Motivo para tu cliente (opcional)</label><input id="cw" maxLength={120} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Ej. Me surgió un imprevisto, perdona." /></div>
      <div className="modal-actions"><button className="modal-btn ghost" onClick={onClose}>Conservar</button><button className="modal-btn danger" disabled={cancel.isPending} onClick={go}>{cancel.isPending ? "Cancelando…" : "Sí, cancelar sesión"}</button></div>
    </Modal>
  );
}
