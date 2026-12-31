"use client";
import { useState } from "react";
import Link from "next/link";
import { KIND_LABEL, upcomingOnly, useMyBookings, type MyBooking } from "@/lib/queries";
import { useAnswerBooking } from "@/lib/sessions";
import { callApp, canJoin, useMyCall } from "@/lib/call";
import { changeSessionLink } from "@/lib/features";
import { DAY3, dayIdx, hhmm } from "@/lib/dates";
import { useNow } from "@/lib/use-now";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { AddToCalendar } from "@/components/AddToCalendar";
const fullWhen = (iso: string) => `${new Date(iso).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })} · ${hhmm(iso)}`;

// Sesión de hoy o de mañana: lo PRIMERO de Hoy (31-dic; antes en HoySide). Se queda hasta que la sesión termina. Desde la 0072 el
// cliente confirma ahí mismo; con "Agregar a mi calendario" su celular también se la recuerda.
export function SessionSoon({ cid }: { cid: string }) {
  const { data: raw } = useMyBookings(cid), now = useNow(15_000), b = upcomingOnly(raw, now)[0];
  if (!b) return null;
  const d0 = new Date(now); d0.setHours(0, 0, 0, 0); const d1 = new Date(b.startsAt); d1.setHours(0, 0, 0, 0);
  const k = Math.round((d1.getTime() - d0.getTime()) / 86_400_000); if (k > 1) return null;
  const start = new Date(b.startsAt).getTime(), live = start <= now.getTime(), mins = Math.max(1, Math.round((start - now.getTime()) / 60_000));
  const when = k === 0 ? (mins <= 90 ? `En ${mins} min` : "Hoy") : "Mañana";
  return (
    <section className="sess-soon" aria-label="Tu próxima sesión">
      <span className="sess-soon-d" aria-hidden><small>{DAY3[dayIdx(d1)]}</small><b>{d1.getDate()}</b></span>
      <div className="sess-soon-txt" role="status">
        <b>{live ? "Tu sesión con Yeff es ahora" : `${when} tienes sesión con Yeff`}</b>
        <span><strong>{hhmm(b.startsAt)}</strong> · {KIND_LABEL[b.kind] ?? "Sesión"} · {b.duration} min</span>
      </div>
      <JoinCall b={b} now={now} />
      {!live && <SessionReply b={b} cid={cid} />}
      <div className="sess-soon-acts">{b.reply === "no" && !live ? <Link href={changeSessionLink(fullWhen(b.startsAt))} className="sess-soon-btn"><Icon name="message" size={14} /> Escribirle a Yeff</Link> : <AddToCalendar s={b} label="Calendario" className="sess-soon-btn" />}<Link href="/inicio/agenda" className="sess-soon-btn ghost">Ver</Link></div>
    </section>
  );
}

// "Entrar a la llamada" (0073): con el enlace de Yeff, desde 15 min antes y hasta que termina. Antes, dice de dónde va a entrar.
export function JoinCall({ b, now, light }: { b: MyBooking; now: Date; light?: boolean }) {
  const near = canJoin(b, now), soon = new Date(b.startsAt).getTime() - now.getTime() < 47 * 3600_000, url = useMyCall(soon ? b.id : undefined, near).data;
  const live = new Date(b.startsAt).getTime() <= now.getTime();
  if (!url || (b.reply === "no" && !live)) return null;
  return near
    ? <a className={`join-btn${light ? " light" : ""}`} href={url} target="_blank" rel="noopener noreferrer"><Icon name="video" size={18} /> Entrar a la llamada</a>
    : <p className={`join-note${light ? " light" : ""}`}><Icon name="video" size={14} /> Entras desde aquí, 15 min antes, por {callApp(url)}.</p>;
}

// "Ahí estaré" / "No puedo" (0072). "No puedo" pide un motivo (opcional) y le avisa a Yeff: la sesión NO se cancela sola, porque el
// cambio lo decide él (regla del 29-oct). Se puede cambiar la respuesta hasta que empiece.
export function SessionReply({ b, cid, light }: { b: MyBooking; cid: string; light?: boolean }) {
  const answer = useAnswerBooking(cid), [ask, setAsk] = useState(false), [change, setChange] = useState(false), tone = light ? " light" : "";
  if (!b.canReply) return null;
  const yes = () => { setChange(false); answer.mutate({ id: b.id, reply: "yes" }); };
  return (
    <>
      {b.reply === "no"
        ? <div className={`srep done${tone}`}><span className="srep-ic no"><Icon name="close" size={13} stroke={2.2} /></span>
            <div className="srep-msg"><b>Le avisamos a Yeff que no puedes</b><small>{b.note ? `"${b.note}". ` : ""}Escríbele para acordar otro horario.</small></div>
            <button type="button" className="srep-chg" disabled={answer.isPending} onClick={yes}>Sí puedo</button></div>
        : b.reply === "yes" && !change
        ? <div className={`srep done${tone}`}><span className="srep-ic"><Icon name="check" size={14} stroke={2.4} /></span>
            <div className="srep-msg"><b>Confirmaste que vas</b></div>
            <button type="button" className="srep-chg" onClick={() => setChange(true)}>Cambiar</button></div>
        : <div className={`srep${tone}`} role="group" aria-label="¿Vas a tu sesión?">
            <button type="button" className="srep-btn yes" disabled={answer.isPending} onClick={yes}><Icon name="check" size={16} stroke={2.4} /> Ahí estaré</button>
            <button type="button" className="srep-btn" disabled={answer.isPending} onClick={() => setAsk(true)}>No puedo</button></div>}
      {ask && <CantGo b={b} busy={answer.isPending} onClose={() => setAsk(false)} onSend={(note) => answer.mutate({ id: b.id, reply: "no", note }, { onSuccess: () => { setAsk(false); setChange(false); } })} />}
    </>
  );
}

const WHY = ["Me surgió un imprevisto", "Estoy trabajando", "Me siento mal", "Prefiero otro horario"];
function CantGo({ b, busy, onClose, onSend }: { b: MyBooking; busy: boolean; onClose: () => void; onSend: (note: string) => void }) {
  const [why, setWhy] = useState(""), [more, setMore] = useState(""), note = [why, more.trim()].filter(Boolean).join(". ").slice(0, 160);
  return (
    <Modal title="¿No puedes ir?" sub={`Sesión del ${fullWhen(b.startsAt)}. Le avisamos a Yeff y él te propone otro horario.`} onClose={() => !busy && onClose()}>
      <div className="srep-why" role="group" aria-label="Motivo">{WHY.map((w) => <button key={w} type="button" aria-pressed={why === w} onClick={() => setWhy(why === w ? "" : w)}>{w}</button>)}</div>
      <div className="modal-field"><label htmlFor="cant-more">Algo más (opcional)</label><input id="cant-more" value={more} maxLength={110} autoComplete="off" placeholder="Por ejemplo: puedo el jueves en la tarde" onChange={(e) => setMore(e.target.value)} /></div>
      <div className="modal-actions"><button type="button" className="modal-btn ghost" disabled={busy} onClick={onClose}>Volver</button><button type="button" className="modal-btn primary" disabled={busy} onClick={() => onSend(note)}>{busy ? "Avisando…" : "Avisarle a Yeff"}</button></div>
    </Modal>
  );
}
