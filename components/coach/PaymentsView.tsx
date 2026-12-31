"use client";
// Pagos (0075): qué entró este mes, a quién cobrarle, a quién se le vence y quién está al día. Y los pagos de un cliente en su ficha.
import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Skeleton } from "@/components/ui/Modal";
import { initials } from "@/lib/format";
import { useClients, type ClientRow } from "@/lib/queries";
import { planMonth, planMonthText, shortDate, type PlanMonth } from "@/lib/planmonth";
import { bogotaToday, cop, methodName, moneyInput, moneyValue, useBilling, useClientPayments, useMonthPayments, useSetPrice, useVoidPayment, type Billing, type Payment } from "@/lib/billing";
import { PayModal, RemindModal } from "./PaymentModals";
type Row = { c: ClientRow; m: PlanMonth; price: number | null; reminded: string | null };
const shift = (month: string, n: number) => { const [y, m] = month.split("-").map(Number), d = new Date(Date.UTC(y, m - 1 + n, 15)); return d.toISOString().slice(0, 7); };
const monthName = (month: string) => { const t = new Date(`${month}-15T12:00:00Z`).toLocaleDateString("es", { month: "long", year: "numeric", timeZone: "UTC" }).replace(" de ", " "); return t.charAt(0).toUpperCase() + t.slice(1); };
const remindedText = (iso: string | null) => { if (!iso) return null; const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000); return d < 1 ? "Recordado hoy" : d === 1 ? "Recordado ayer" : d <= 10 ? `Recordado hace ${d} días` : null; };
const sumPrice = (xs: Row[]) => xs.reduce((a, r) => a + (r.price ?? 0), 0);

export function PaymentsView() {
  const clients = useClients(), bill = useBilling(), now = bogotaToday().slice(0, 7), [month, setMonth] = useState(now), pays = useMonthPayments(month, !!bill.data?.ready);
  const [pay, setPay] = useState<ClientRow | null>(null), [rem, setRem] = useState<ClientRow | null>(null), [ok, setOk] = useState(false);
  if (clients.isPending || bill.isPending) return <Skeleton rows={4} />;
  if (clients.isError || bill.isError) return <div className="card"><p role="alert" style={{ fontSize: 14 }}>No pudimos cargar los pagos. <button className="filter-chip" onClick={() => { void clients.refetch(); void bill.refetch(); }}>Reintentar</button></p></div>;
  const head = <div className="topbar"><div className="greeting"><div className="greeting-eyebrow">Pagos</div><h1>Pagos</h1><p className="greeting-sub">Lo que te pagan por fuera, anotado. La app no cobra por ti.</p></div></div>;
  if (!bill.data.ready) return <div>{head}<div className="card"><p style={{ fontSize: 14 }}>Falta correr la migración 0075 en Supabase para llevar los pagos.</p></div></div>;
  const rows: Row[] = clients.data.filter((c) => c.status === "active" && c.planId).map((c) => ({ c, m: planMonth(c.planSince), price: bill.data.by[c.id]?.price ?? null, reminded: bill.data.by[c.id]?.remindedAt ?? null })).filter((r): r is Row => !!r.m).sort((a, b) => a.m.daysLeft - b.m.daysLeft || a.c.name.localeCompare(b.c.name));
  const due = rows.filter((r) => r.m.expired), soon = rows.filter((r) => r.m.soon), fine = rows.filter((r) => !r.m.expired && !r.m.soon), list = pays.data ?? [], total = list.reduce((a, p) => a + p.amount, 0), noPrice = due.filter((r) => !r.price).length;
  const acts = { onPay: setPay, onRemind: setRem };
  return (
    <div>
      {head}
      <section className="py-hero" aria-label="Resumen del mes">
        <div className="py-month"><button type="button" aria-label="Mes anterior" onClick={() => setMonth(shift(month, -1))}><Icon name="chevronLeft" size={16} /></button><b>{monthName(month)}</b><button type="button" aria-label="Mes siguiente" disabled={month >= now} onClick={() => setMonth(shift(month, 1))}><Icon name="chevron" size={16} /></button></div>
        <small className="py-k">Recibido</small><div className="py-total">{pays.isPending ? "…" : cop(total)}</div><p className="py-n">{pays.isPending ? " " : list.length ? `${list.length} pago${list.length === 1 ? "" : "s"}` : "Sin pagos anotados"}</p>
        <div className="py-tiles"><div className={due.length ? "hot" : ""}><small>Por cobrar</small><b>{due.length ? (sumPrice(due) ? cop(sumPrice(due)) : due.length) : "Nada"}</b><span>{due.length ? `${due.length} vencido${due.length === 1 ? "" : "s"}${noPrice && sumPrice(due) ? `, ${noPrice} sin precio` : ""}` : "todos al día"}</span></div>
          <div><small>Vencen en 7 días</small><b>{soon.length}</b><span>{sumPrice(soon) ? cop(sumPrice(soon)) : soon.length ? "sin precio" : "ninguno"}</span></div><div><small>Al día</small><b>{fine.length}</b><span>de {rows.length} con plan</span></div></div>
      </section>
      {!rows.length && <div className="card"><p style={{ fontSize: 14, color: "var(--text-dim)" }}>Cuando actives el plan de un cliente, aparece aquí con su vencimiento.</p></div>}
      {!!due.length && <Group title="Por cobrar" rows={due} {...acts} />}
      {!!soon.length && <Group title="Vencen pronto" rows={soon} {...acts} />}
      {!!fine.length && <div className="card py-card"><button type="button" className="py-fold" aria-expanded={ok} onClick={() => setOk(!ok)}><b>Al día</b><span>{fine.length}</span><Icon name={ok ? "up" : "down"} size={14} /></button>{ok && fine.map((r) => <DueRow key={r.c.id} r={r} {...acts} />)}</div>}
      <div className="card py-card"><h2 className="py-h">Pagos de {monthName(month).toLowerCase()}</h2>
        {pays.isPending ? <div className="sk" style={{ height: 60 }} /> : pays.isError ? <p role="alert" className="py-empty">No pudimos cargarlos. <button className="filter-chip" onClick={() => pays.refetch()}>Reintentar</button></p> : !list.length ? <p className="py-empty">Aún no hay pagos anotados en este mes.</p> : list.map((p) => <PayRow key={p.id} p={p} name />)}</div>
      {pay && <PayModal c={pay} onClose={() => setPay(null)} />}{rem && <RemindModal c={rem} onClose={() => setRem(null)} />}
    </div>
  );
}
function Group({ title, rows, ...a }: { title: string; rows: Row[]; onPay: (c: ClientRow) => void; onRemind: (c: ClientRow) => void }) { return <div className="card py-card"><h2 className="py-h">{title}<span>{rows.length}</span></h2>{rows.map((r) => <DueRow key={r.c.id} r={r} {...a} />)}</div>; }
function DueRow({ r, onPay, onRemind }: { r: Row; onPay: (c: ClientRow) => void; onRemind: (c: ClientRow) => void }) {
  const seen = remindedText(r.reminded);
  return (
    <div className={`py-row${r.m.expired ? " due" : ""}`}>
      <Link href={`/coach/clientes/${r.c.id}?tab=Resumen`} className="py-who"><span className="py-av" aria-hidden>{initials(r.c.name)}</span><span><b>{r.c.name}</b><small>{planMonthText(r.m)}</small>{seen && <small className="py-seen">{seen}</small>}</span></Link>
      <PriceTag clientId={r.c.id} name={r.c.name} price={r.price} />
      <div className="py-acts"><button type="button" className="pd-btn primary" onClick={() => onPay(r.c)}>Registrar pago</button>{(r.m.expired || r.m.soon) && <button type="button" className="pd-btn" onClick={() => onRemind(r.c)}>Recordarle</button>}</div>
    </div>
  );
}
// El precio se toca y se cambia ahí mismo.
function PriceTag({ clientId, name, price }: { clientId: string; name: string; price: number | null }) {
  const set = useSetPrice(), [v, setV] = useState<string | null>(null), done = () => { if (v === null) return; const n = moneyValue(v) || null; setV(null); if (n !== price) set.mutate({ clientId, price: n }); };
  if (v === null) return <button type="button" className={`py-price${price ? "" : " none"}`} aria-label={price ? `Precio de ${name}: ${cop(price)}. Cambiar` : `Poner precio a ${name}`} onClick={() => setV(price ? moneyInput(String(price)) : "")}>{set.isPending ? "Guardando…" : price ? <>{cop(price)}<small>al mes</small></> : "Poner precio"}</button>;
  return <span className="py-edit"><i aria-hidden>$</i><input autoFocus inputMode="numeric" aria-label={`Precio al mes de ${name}`} value={v} placeholder="0" onChange={(e) => setV(moneyInput(e.target.value))} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") done(); if (e.key === "Escape") setV(null); }} /></span>;
}
function PayRow({ p, name }: { p: Payment; name?: boolean }) {
  const undo = useVoidPayment(), [sure, setSure] = useState(false);
  return (
    <div className="py-pay"><span className="py-day"><b>{Number(p.paidOn.slice(8))}</b><small>{new Date(`${p.paidOn}T12:00:00Z`).toLocaleDateString("es", { month: "short", timeZone: "UTC" })}</small></span>
      <span className="py-info"><b>{name ? p.clientName : methodName(p.method)}</b><small>{[name ? methodName(p.method) : null, p.months ? `${p.months} mes${p.months === 1 ? "" : "es"}${p.plan ? ` de ${p.plan}` : ""}` : "Otro concepto", p.note].filter(Boolean).join(" · ")}</small></span>
      <span className="py-amt">{cop(p.amount)}</span>
      {sure ? <span className="py-sure"><button type="button" className="pd-btn danger" disabled={undo.isPending} onClick={() => undo.mutate(p.id)}>{undo.isPending ? "Deshaciendo…" : "Sí, deshacer"}</button><button type="button" className="pd-btn" onClick={() => setSure(false)}>No</button></span>
        : <button type="button" className="py-undo" aria-label={`Deshacer el pago de ${cop(p.amount)}${name ? ` de ${p.clientName}` : ""}`} onClick={() => setSure(true)}>Deshacer</button>}
    </div>
  );
}
/** En la ficha del cliente (Resumen). */
export function ClientPaymentsCard({ c }: { c: ClientRow }) {
  const bill = useBilling(), ready = !!bill.data?.ready, q = useClientPayments(c.id, ready), [pay, setPay] = useState(false), [rem, setRem] = useState(false), [all, setAll] = useState(false), b: Billing["by"][string] | undefined = bill.data?.by[c.id], m = c.planId ? planMonth(c.planSince) : null, list = q.data ?? [];
  if (!ready) return null;
  return (
    <div className="card py-card" style={{ marginBottom: 18 }}>
      <div className="py-chead"><div><h2 className="py-h">Pagos</h2><p className="py-sub">{m ? `${planMonthText(m)}` : "Sin plan"}{list.length ? ` · último: ${shortDate(list[0].paidOn)}` : ""}</p></div><PriceTag clientId={c.id} name={c.name} price={b?.price ?? null} /></div>
      {list.slice(0, all ? 60 : 3).map((p) => <PayRow key={p.id} p={p} />)}{q.data && !list.length && <p className="py-empty">Aún no le has anotado pagos.</p>}
      {list.length > 3 && <button type="button" className="py-skip" onClick={() => setAll(!all)}>{all ? "Ver menos" : `Ver los ${list.length}`}</button>}
      <div className="py-acts"><button type="button" className="pd-btn primary" onClick={() => setPay(true)}>Registrar pago</button>{m && (m.expired || m.soon) && <button type="button" className="pd-btn" onClick={() => setRem(true)}>Recordarle</button>}</div>
      {pay && <PayModal c={c} onClose={() => setPay(false)} />}{rem && <RemindModal c={c} onClose={() => setRem(false)} />}
    </div>
  );
}
