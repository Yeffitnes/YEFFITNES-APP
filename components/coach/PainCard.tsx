"use client";
// "Molestias de tus clientes" (0074): en el panel (todas las abiertas) y en Entrenamiento de la ficha (las de ese cliente y su
// historia). "Atender" abre una sola ventana: cambiar el ejercicio en todo su plan, escribirle, o solo marcarlo atendido.
import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { ExPic } from "@/components/ExPic";
import { initials } from "@/lib/format";
import { useFocusAnchor } from "@/lib/focus";
import { useExercises } from "@/lib/queries";
import { areaName, levelName, useClientPains, useOpenPains, useResolvePain, type Pain } from "@/lib/pain";
const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000)); return m < 1 ? "ahora" : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : m < 2880 ? "ayer" : `hace ${Math.round(m / 1440)} días`; };
const Lvl = ({ l }: { l: number }) => <span className={`pc-lvl l${l}`}>{levelName(l)}</span>;

export function PainCard() {
  const q = useOpenPains(), [sel, setSel] = useState<Pain | null>(null), list = q.data ?? [];
  useFocusAnchor("molestias");
  if (!list.length && !sel) return null;
  return (
    <div className="card req-card pc-card" id="molestias">
      <div className="card-head"><div><div className="card-tag"><span className="live-dot" aria-hidden />Molestias</div><div className="card-title">{list.length === 1 ? "A 1 cliente le duele algo" : `${list.length} molestias por atender`}</div></div></div>
      {list.map((p) => (
        <div key={p.id} className="dsh-row req-line">
          <Link href={`/coach/clientes/${p.clientId}?tab=Entrenamiento`} className="dsh-main"><div className="attn-avatar">{initials(p.clientName)}</div>
            <div className="attn-body"><div className="attn-name">{p.clientName}</div><div className="pc-what"><b>{areaName(p.area)}</b> <Lvl l={p.level} /></div><div className="pc-ex">En {p.exercise}{p.note ? ` · "${p.note}"` : ""}</div><div className="req-when">{ago(p.at)}</div></div></Link>
          <div className="fu-acts"><button type="button" className="dsh-write" onClick={() => setSel(p)}>Atender</button><Link className="attn-ghost" href={`/coach/mensajes?c=${p.clientId}`}><Icon name="message" size={12} /> Escribirle</Link></div>
        </div>))}
      {sel && <AttendModal p={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

export function ClientPains({ clientId }: { clientId: string }) {
  const q = useClientPains(clientId), [sel, setSel] = useState<Pain | null>(null), [more, setMore] = useState(false), all = q.data ?? [], open = all.filter((p) => p.status === "open"), past = all.filter((p) => p.status === "resolved");
  if (!all.length && !sel) return null;
  return (
    <div className="card pc-card" style={{ marginBottom: 16 }}>
      <div className="card-tag">Molestias</div>
      {open.map((p) => <div key={p.id} className="pc-line"><div className="attn-body"><div className="pc-what"><b>{areaName(p.area)}</b> <Lvl l={p.level} /></div><div className="pc-ex">En {p.exercise}{p.note ? ` · "${p.note}"` : ""} · {ago(p.at)}</div></div><button type="button" className="dsh-write" onClick={() => setSel(p)}>Atender</button></div>)}
      {!!past.length && <button type="button" className="pc-more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Ocultar" : `Ver ${past.length} atendida${past.length === 1 ? "" : "s"}`} <Icon name={more ? "up" : "down"} size={12} /></button>}
      {more && past.map((p) => <div key={p.id} className="pc-line past"><div className="attn-body"><div className="pc-what"><b>{areaName(p.area)}</b> <Lvl l={p.level} /></div><div className="pc-ex">{new Date(p.at).toLocaleDateString("es", { day: "numeric", month: "short" })} · {p.exercise}{p.changedTo ? `, cambiado por ${p.changedTo}` : ""}{p.coachNote ? ` · "${p.coachNote}"` : ""}</div></div></div>)}
      {sel && <AttendModal p={sel} onClose={() => setSel(null)} />}
    </div>
  );
}

function AttendModal({ p, onClose }: { p: Pain; onClose: () => void }) {
  const exs = useExercises(), save = useResolvePain(), [to, setTo] = useState<string | null>(null), [find, setFind] = useState(""), [note, setNote] = useState(""), first = p.clientName.split(" ")[0];
  const list = useMemo(() => {
    const all = (exs.data ?? []).filter((e) => e.id !== p.exerciseId), mine = exs.data?.find((e) => e.id === p.exerciseId), f = find.trim().toLowerCase();
    const ok = (mine?.alts ?? []).map((id) => all.find((e) => e.id === id)).filter((e): e is NonNullable<typeof e> => !!e);
    if (f) return { t: "Resultados", xs: all.filter((e) => `${e.name} ${e.muscle ?? ""}`.toLowerCase().includes(f)).slice(0, 12), ok };
    if (ok.length) return { t: "Sustitutos que aprobaste", xs: ok, ok };
    const same = mine?.muscle ? all.filter((e) => e.muscle === mine.muscle).slice(0, 8) : [];
    return { t: same.length ? "Del mismo músculo" : "", xs: same, ok };
  }, [exs.data, p.exerciseId, find]);
  const chosen = exs.data?.find((e) => e.id === to), xs = chosen && !list.xs.some((e) => e.id === to) ? [chosen, ...list.xs] : list.xs;
  return (
    <Modal title={`Atender a ${first}`} sub={`${areaName(p.area)}, molestia ${levelName(p.level).toLowerCase()}, haciendo ${p.exercise}.${p.note ? ` "${p.note}"` : ""}`} onClose={() => !save.isPending && onClose()}>
      {p.exerciseId && <>
        <div className="pc-h">Cambiar {p.exercise} por</div>
        <input className="pc-find" type="search" aria-label="Buscar otro ejercicio" placeholder="Buscar en tus ejercicios…" value={find} onChange={(e) => setFind(e.target.value)} />
        {exs.isPending ? <div className="sk" style={{ height: 56 }} /> : <>
          {list.t && !!xs.length && <div className="pc-t">{list.t}</div>}
          {!xs.length && <p className="pc-none">{find.trim() ? "Ningún ejercicio con ese nombre." : "Este ejercicio no tiene sustitutos. Busca otro arriba."}</p>}
          <div className="pc-opts" role="group" aria-label="Ejercicio nuevo">{xs.map((e) => <button key={e.id} type="button" aria-pressed={to === e.id} onClick={() => setTo(to === e.id ? null : e.id)}><ExPic image={e.image} name={e.name} size={38} className="sm" fallback={<span className="pc-ph" aria-hidden><Icon name="dumbbell" size={16} /></span>} /><span><b>{e.name}</b><small>{e.muscle || " "}</small></span>{to === e.id && <Icon name="check" size={15} stroke={2.4} />}</button>)}</div></>}
        {to && <p className="pc-info">Se cambia en todos los días de su plan donde está. Conserva series y descanso; el peso queda vacío para que lo pongas de nuevo.</p>}</>}
      <div className="modal-field"><label htmlFor="pc-note">Mensaje para {first} (opcional)</label><input id="pc-note" value={note} maxLength={180} autoComplete="off" placeholder="Por ejemplo: baja el peso esta semana y me cuentas" onChange={(e) => setNote(e.target.value)} /></div>
      <div className="modal-actions"><button type="button" className="modal-btn ghost" disabled={save.isPending} onClick={onClose}>Cerrar</button>
        <button type="button" className="modal-btn primary" disabled={save.isPending} onClick={() => save.mutate({ pain: p, toId: to, note }, { onSuccess: onClose })}>{save.isPending ? "Guardando…" : to ? "Cambiar y avisarle" : note.trim() ? "Enviar respuesta" : "Solo marcar atendido"}</button></div>
    </Modal>
  );
}
