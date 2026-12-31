"use client";
import Link from "next/link";
import { isToday, useSoonSessions } from "@/lib/sessions";
import { useOpenPains } from "@/lib/pain";
import { useEffect, useRef, useState } from "react";
import "@/app/messages.css";
import { localDate, upcomingOnly, useUnseenActivity, useClients, useCoachAttention, useCoachReports, useMe, useMyBookings, useTodayReport } from "@/lib/queries";
import { needs } from "@/lib/attention";
import { useLiveSync } from "@/lib/live";
import { useAfterBoot } from "@/lib/use-now";
import { useQueryClient } from "@tanstack/react-query";
import { fetchThread, threadKey, useMessagesRealtime, useUnread } from "@/lib/messages";
import { useProfile, useToast } from "@/components/Providers";
import { enablePush, pushState, pushTestText, resyncPush, testPush, type PushState } from "@/lib/push-client";
import { QuickSearch } from "@/components/coach/QuickSearch";
import { hasFeature } from "@/lib/features";
import { useInstall } from "@/lib/install";
import { focusAnchor } from "@/lib/focus";
import { planMonth } from "@/lib/planmonth";
import { useHabitBoard } from "@/lib/extras";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { clientRequests, useFeatureRequests } from "@/lib/requests";
import { usePendingWeekSums } from "@/lib/weeksum";

type Item = { key: string; text: string; href: string; hot?: boolean };   // hot: prioritario (solicitudes de clientes), arriba y en rojo
const PUSH_TXT: Record<PushState, string> = { unsupported: "Tu navegador no permite avisos. Instala la app en la pantalla de inicio e inténtalo de nuevo.", not_configured: "Los avisos aún no están configurados.", denied: "Bloqueaste los avisos. Actívalos en los ajustes del navegador o del teléfono.", off: "Activar avisos en este teléfono", on: "Avisos activados en este teléfono" };

function useItems(side: "client" | "coach"): Item[] {
  const boot = useAfterBoot(), { profileId } = useProfile(), me = useMe(side === "client" ? profileId : ""), cid = side === "client" && boot ? me.data?.id ?? "" : "";
  const unread = useUnread(), today = localDate();
  const wantsReport = side === "client" && hasFeature(me.data?.features, "daily_report");
  const rep = useTodayReport(cid, today, wantsReport && boot), bookings = useMyBookings(cid);
  // Lo del coach solo se pide en el panel del coach (antes el portal del cliente también lo pedía y lo repetía cada minuto).
  const coach = side === "coach", hab = useHabitBoard(coach && boot), clients = useClients(coach), reports = useCoachReports(coach), activity = useUnseenActivity(coach), attn = useCoachAttention(coach), freqs = useFeatureRequests(coach), wsums = usePendingWeekSums(coach), soon = useSoonSessions(coach), pains = useOpenPains(coach);
  const items: Item[] = [], n = unread.data ?? 0;
  if (n > 0) items.push({ key: "msg", text: side === "coach" ? `${n} mensaje${n === 1 ? "" : "s"} sin leer` : `Tu coach te escribió (${n} sin leer)`, href: side === "coach" ? "/coach/mensajes" : "/inicio/mensajes" });
  if (side === "client") {
    if (wantsReport && rep.data === null) items.push({ key: "rep", text: "Aún no envías tu reporte de hoy", href: "/inicio#reporte" });
    const next = upcomingOnly(bookings.data)[0];
    if (next) { const ms = new Date(next.startsAt).getTime() - Date.now(); if (ms < 36 * 3600_000) items.push({ key: "bk", text: `Tu sesión: ${new Date(next.startsAt).toLocaleDateString("es", { weekday: "long" })} a las ${new Date(next.startsAt).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}`, href: "/inicio/agenda" }); }
  } else {
    const unseen = (reports.data ?? []).filter((r) => !r.seen).length, pending = (clients.data ?? []).filter((c) => c.status === "pending").length;
    if (unseen) items.push({ key: "rep", text: `${unseen} reporte${unseen === 1 ? "" : "s"} por revisar`, href: "/coach/reportes" });
    const act = activity.data ?? 0;
    if (act) items.push({ key: "act", text: `${act} avance${act === 1 ? "" : "s"} de clientes (entrenamiento o nutrición)`, href: "/coach" });
    const expired = (clients.data ?? []).filter((c) => c.status === "active" && c.planId && planMonth(c.planSince)?.expired).length;
    if (expired) items.push({ key: "plan", text: `${expired} plan${expired === 1 ? "" : "es"} mensual${expired === 1 ? "" : "es"} vencido${expired === 1 ? "" : "s"}: renueva o cancela`, href: "/coach#planes" });
    const dueSoon = (clients.data ?? []).filter((c) => { const m = c.status === "active" && c.planId ? planMonth(c.planSince) : null; return !!m && !m.expired && m.daysLeft <= 2; }).length;
    if (dueSoon) items.push({ key: "plan-soon", text: `${dueSoon} plan${dueSoon === 1 ? " vence" : "es vencen"} en 2 días o menos`, href: "/coach#planes" });
    // Hábitos (14-nov): quién está por debajo de su meta en la semana.
    const habLow = hab.rows.filter((r) => r.lows > 0).length;
    if (habLow) items.push({ key: "hab", text: `${habLow} cliente${habLow === 1 ? "" : "s"} por debajo en sus hábitos esta semana`, href: "/coach/habitos" });
    // Solicitudes de clientes (22-nov): primero de todo y en rojo. Con una sola, con nombre.
    const reqs = clientRequests(clients.data ?? [], freqs.data ?? []);
    // Resúmenes por enviar (22-nov): también prioritario, después de las solicitudes.
    const ws = wsums.data ?? [];
    // "No puedo ir" (0072): urgente mientras la sesión siga reservada.
    const cant = (soon.data ?? []).filter((s) => s.reply === "no" && new Date(s.startsAt).getTime() > Date.now());
    if (cant.length) items.unshift({ key: "cant", hot: true, href: "/coach#sesiones", text: cant.length === 1 ? `${cant[0].clientName} no puede ir a su sesión de ${isToday(cant[0].startsAt) ? "hoy" : "mañana"}` : `${cant.length} clientes no pueden ir a su sesión` });
    const pn = pains.data ?? [];   // "Me duele" (0074)
    if (pn.length) items.unshift({ key: "pain", hot: true, href: "/coach#molestias", text: pn.length === 1 ? `${pn[0].clientName}: le molesta en ${pn[0].exercise}` : `${pn.length} molestias de clientes por atender` });
    if (ws.length) items.unshift({ key: "wsum", hot: true, href: "/coach#resumenes", text: ws.length === 1 ? `${ws[0].name} completó su semana ${ws[0].n}: envíale el resumen` : `${ws.length} resúmenes de semana por enviar` });
    if (reqs.length) items.unshift({ key: "req", hot: true, href: "/coach#solicitudes", text: reqs.length === 1 ? `${reqs[0].name}: ${reqs[0].text.charAt(0).toLowerCase()}${reqs[0].text.slice(1)}` : `${reqs.length} solicitudes de clientes${pending ? ` (${pending} nuevo${pending === 1 ? "" : "s"} esperando plan)` : ""}` });
    // "Necesitan tu atención" (29-oct): urgentes por contactar y lo que falta configurar, también en la campanita.
    const nd = needs(attn.data ?? [], new Map((clients.data ?? []).map((c) => [c.id, c.name])));
    const urgent = new Set(nd.filter((x) => x.kind === "urgent").map((x) => x.clientId)).size, setup = new Set(nd.filter((x) => x.kind === "setup").map((x) => x.clientId)).size;
    if (urgent) items.splice(items.filter((x) => x.hot).length, 0, { key: "urg", text: `${urgent} cliente${urgent === 1 ? "" : "s"} urgente${urgent === 1 ? "" : "s"} por contactar (2 días o más sin actividad o sin reporte)`, href: "/coach#atencion" });
    if (setup) items.push({ key: "setup", text: `${setup} cliente${setup === 1 ? "" : "s"} sin rutina o nutrición completa`, href: "/coach#atencion" });
  }
  return items;
}

export function ActionsBar({ side }: { side: "client" | "coach" }) {
  useMessagesRealtime(side);
  const { profileId: pid } = useProfile(), meLive = useMe(side === "client" ? pid : "");
  useLiveSync(side, side === "client" ? meLive.data?.id : undefined);   // tiempo real (29-oct)
  const qc = useQueryClient();
  const boot = useAfterBoot(1500);
  useEffect(() => { if (side === "client" && boot) void qc.prefetchQuery({ queryKey: threadKey(), queryFn: () => fetchThread(), staleTime: 10_000 }); }, [qc, side, boot]);   // "Mensajes" abre al instante
  const inst = useInstall(), items = useItems(side), unread = useUnread().data ?? 0, [open, setOpen] = useState(false), [ps, setPs] = useState<PushState>("off"), [busy, setBusy] = useState(false), box = useRef<HTMLDivElement>(null);
  const { profileId } = useProfile(), pathname = usePathname(), toast = useToast();
  useEffect(() => { void pushState().then(setPs); void resyncPush(profileId); }, [profileId]);
  // Se vuelve a revisar al abrir la campanita y al volver a la app: si se activaron en la pantalla obligatoria (o en Ajustes),
  // aquí ya no debe salir "Activar" (antes el estado se leía una sola vez y quedaba viejo).
  useEffect(() => { if (open) void pushState().then(setPs); }, [open]);
  useEffect(() => { const v = () => { if (document.visibilityState === "visible") void pushState().then(setPs); }; document.addEventListener("visibilitychange", v); return () => document.removeEventListener("visibilitychange", v); }, []);
  useEffect(() => { const nav = navigator as Navigator & { setAppBadge?: (n: number) => Promise<void>; clearAppBadge?: () => Promise<void> }; try { void (unread > 0 ? nav.setAppBadge?.(unread) : nav.clearAppBadge?.()); } catch { /* sin soporte */ } }, [unread]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  // Cliente: las notificaciones son obligatorias (FirstRun), así que aquí solo se pueden ENCENDER, no apagar.
  // Pedido de Cristian (28-oct): en la app NO hay botón para desactivar los avisos (ni cliente ni coach). Solo aparece "Activar"
  // cuando están apagados; si alguien los quiere quitar, lo hace en los ajustes del teléfono o del navegador.
  const [testing, setTesting] = useState(false), [testMsg, setTestMsg] = useState("");
  const runTest = async () => { if (testing) return; setTesting(true); setTestMsg(""); try { setTestMsg(pushTestText(await testPush())); } catch { setTestMsg("No pudimos hacer la prueba. Revisa tu conexión."); } finally { setTesting(false); } };
  const turnOnPush = async () => { if (busy || ps !== "off") return; setBusy(true); try { setPs(await enablePush()); } catch { setPs("off"); toast("No pudimos activar los avisos en este equipo. Inténtalo de nuevo o usa Chrome.", true); } finally { setBusy(false); } };
  const msgHref = side === "coach" ? "/coach/mensajes" : "/inicio/mensajes";
  return (
    <div className="actions-bar" ref={box}>
      {side === "coach" && <QuickSearch />}
      <Link href={msgHref} className="act-btn" aria-label={`Mensajes${unread ? `, ${unread} sin leer` : ""}`}>
        <svg viewBox="0 0 20 20"><path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 15 14H9l-3.5 3v-3H5a1.5 1.5 0 0 1-1.5-1.5v-7z" /></svg>
        <span className="act-label">Mensajes</span>{unread > 0 && <span className="act-dot">{unread > 9 ? "9+" : unread}</span>}
      </Link>
      <button type="button" className="act-btn" aria-label={`Avisos${items.length ? `, ${items.length}` : ""}`} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <svg viewBox="0 0 20 20"><path d="M10 3.5a4.5 4.5 0 0 0-4.5 4.5c0 3.5-1.5 4.5-1.5 5.5h12c0-1-1.5-2-1.5-5.5A4.5 4.5 0 0 0 10 3.5zM8.3 15.5a1.8 1.8 0 0 0 3.4 0" /></svg>
        {items.length > 0 && <span className="act-dot">{items.length}</span>}
      </button>
      {open && <div className="act-pop" role="dialog" aria-label="Avisos">
        <div className="act-pop-title">Avisos</div>
        {!items.length && <p className="act-empty">Todo al día. No tienes pendientes.</p>}
        {items.map((i) => <Link key={i.key} href={i.href} className={`act-item${i.hot ? " hot" : ""}`} onClick={(e) => { setOpen(false); const [p, h] = i.href.split("#"); if (h && p === pathname) { e.preventDefault(); focusAnchor(h); } }}>{i.text}<Icon name="chevron" size={14} /></Link>)}
        {inst.canInstall && <button type="button" className="act-push" onClick={() => void inst.install()}><Icon name="download" size={16} />Instalar la app en este teléfono</button>}
        {inst.iosHint && <p className="act-empty" style={{ margin: "8px 4px 0" }}>Para instalar en iPhone: toca Compartir y luego “Añadir a pantalla de inicio”.</p>}
        {ps === "off" && <button type="button" className="act-push" onClick={() => void turnOnPush()} disabled={busy}>
          <Icon name="bell" size={16} />{busy ? "Activando…" : PUSH_TXT.off}
        </button>}
        {ps === "denied" && <p className="act-empty" style={{ margin: "8px 4px 0" }}>{PUSH_TXT.denied}</p>}
        {ps === "on" && <button type="button" className="act-test" onClick={() => void runTest()} disabled={testing}>{testing ? "Enviando prueba…" : "Probar avisos en este teléfono"}</button>}
        {testMsg && <p className="act-empty" role="status" style={{ margin: "8px 4px 0" }}>{testMsg}</p>}
      </div>}
    </div>
  );
}
