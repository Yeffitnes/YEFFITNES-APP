"use client";
// Registrar un pago y recordarlo (0075). El recordatorio sale como un mensaje normal de Yeff, que puede leer y cambiar antes.
import { useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useRenewPlan, type ClientRow } from "@/lib/queries";
import { addDays, planMonth, planMonthText, shortDate } from "@/lib/planmonth";
import { bogotaToday, cop, endsAfter, METHODS, moneyInput, moneyValue, useBilling, useMarkReminded, useRegisterPayment } from "@/lib/billing";
import { sendErrorText, useSendMessage } from "@/lib/messages";
import { useToast } from "@/components/Providers";

export function PayModal({ c, onClose }: { c: ClientRow; onClose: () => void }) {
  const bill = useBilling(), save = useRegisterPayment(), renew = useRenewPlan(), id = useRef(crypto.randomUUID()).current, price = bill.data?.by[c.id]?.price ?? null, today = bogotaToday(), first = c.name.split(" ")[0];
  const [amt, setAmt] = useState<string | null>(null), [method, setMethod] = useState("nequi"), [on, setOn] = useState(today), [months, setMonths] = useState(c.planId ? 1 : 0), [note, setNote] = useState("");
  const shown = amt ?? (price ? moneyInput(String(price * Math.max(1, months))) : ""), val = moneyValue(shown), m = planMonth(c.planSince), busy = save.isPending || renew.isPending;
  return (
    <Modal title={`Pago de ${first}`} sub={c.plan ? `Plan ${c.plan}${m ? ` · ${planMonthText(m)}` : ""}` : "Sin plan asignado"} onClose={() => !busy && onClose()}>
      <div className="modal-field"><label htmlFor="py-amt">¿Cuánto pagó?</label><div className="py-money"><span aria-hidden>$</span><input id="py-amt" inputMode="numeric" autoComplete="off" value={shown} placeholder="0" onChange={(e) => setAmt(moneyInput(e.target.value))} /><em>COP</em></div></div>
      <div className="py-lbl">¿Cómo pagó?</div>
      <div className="py-chips" role="group" aria-label="¿Cómo pagó?">{METHODS.map(([k, t]) => <button key={k} type="button" aria-pressed={method === k} onClick={() => setMethod(k)}>{t}</button>)}</div>
      <div className="modal-row2"><div className="modal-field"><label htmlFor="py-on">¿Qué día?</label><input id="py-on" type="date" value={on} max={today} min={addDays(today, -365)} onChange={(e) => setOn(e.target.value || today)} /></div>
        <div className="modal-field"><label htmlFor="py-mo">¿Qué cubre?</label><select id="py-mo" value={months} onChange={(e) => setMonths(Number(e.target.value))}>{c.planId && [1, 2, 3, 6, 12].map((n) => <option key={n} value={n}>{n === 1 ? "1 mes" : `${n} meses`}</option>)}<option value={0}>Otra cosa (no renueva)</option></select></div></div>
      <div className="modal-field"><label htmlFor="py-note">Nota (opcional, solo la ves tú)</label><input id="py-note" value={note} maxLength={140} autoComplete="off" onChange={(e) => setNote(e.target.value)} /></div>
      <p className="py-ends">{months ? <>El plan queda hasta el <b>{shortDate(endsAfter(c.planSince, months, today))}</b>.{m && !m.expired ? " Se suma a los días que le quedan." : ""}</> : "Solo se anota. La fecha del plan no cambia."}</p>
      <div className="modal-actions"><button type="button" className="modal-btn ghost" disabled={busy} onClick={onClose}>Cancelar</button>
        <button type="button" className="modal-btn primary" disabled={!val || busy} onClick={() => save.mutate({ id, clientId: c.id, amount: val, method, paidOn: on, months, note }, { onSuccess: onClose })}>{save.isPending ? "Guardando…" : months ? "Guardar y renovar" : "Guardar pago"}</button></div>
      {m?.expired && <button type="button" className="py-skip" disabled={busy} onClick={() => renew.mutate(c.id, { onSuccess: onClose })}>Renovar 30 días sin anotar el pago</button>}
    </Modal>
  );
}

export function RemindModal({ c, onClose }: { c: ClientRow; onClose: () => void }) {
  const bill = useBilling(); return bill.data ? <Remind c={c} price={bill.data.by[c.id]?.price ?? null} info={bill.data.payInfo ?? ""} onClose={onClose} /> : null;
}
function Remind({ c, price, info, onClose }: { c: ClientRow; price: number | null; info: string; onClose: () => void }) {
  const send = useSendMessage(c.id), mark = useMarkReminded(), toast = useToast(), first = c.name.split(" ")[0], m = planMonth(c.planSince);
  const [how, setHow] = useState(info), [own, setOwn] = useState<string | null>(null);
  const when = !m ? "" : m.daysLeft < 0 ? `venció el ${shortDate(m.endsOn)}` : m.daysLeft === 0 ? "vence hoy" : m.daysLeft === 1 ? "vence mañana" : `vence el ${shortDate(m.endsOn)}`;
  const auto = `Hola ${first}, tu plan${c.plan ? ` ${c.plan}` : ""} ${when}.${price ? ` El valor del mes es ${cop(price)}.` : ""}${how.trim() ? ` Puedes pagar por ${how.trim().replace(/[.\s]+$/, "")}.` : ""} Cuando pagues, mándame el comprobante por aquí.`, text = own ?? auto, busy = send.isPending || mark.isPending;
  const go = () => send.mutate({ body: text.trim() }, { onSuccess: () => { mark.mutate({ clientId: c.id, payInfo: how.trim() !== info.trim() ? how : undefined }); toast(`Recordatorio enviado a ${first}`); onClose(); }, onError: (e) => toast(sendErrorText(e), true) });
  return (
    <Modal title={`Recordarle a ${first}`} sub="Le llega como un mensaje tuyo. Puedes cambiarlo antes de enviarlo." onClose={() => !busy && onClose()}>
      <div className="modal-field"><label htmlFor="py-how">Cómo pagarte (se guarda para la próxima)</label><input id="py-how" value={how} maxLength={200} autoComplete="off" placeholder="Nequi y tu número" onChange={(e) => { setHow(e.target.value); setOwn(null); }} /></div>
      <div className="modal-field"><label htmlFor="py-msg">Mensaje</label><textarea id="py-msg" className="py-msg" rows={5} maxLength={600} value={text} onChange={(e) => setOwn(e.target.value)} /></div>
      <div className="modal-actions"><button type="button" className="modal-btn ghost" disabled={busy} onClick={onClose}>Cancelar</button><button type="button" className="modal-btn primary" disabled={busy || !text.trim()} onClick={go}>{busy ? "Enviando…" : "Enviar mensaje"}</button></div>
    </Modal>
  );
}
