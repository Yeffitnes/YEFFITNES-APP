import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { pushConfigured, sendPush, type Target } from "@/lib/push";
export const dynamic = "force-dynamic";
// El cliente dijo que no puede ir a su sesión (o que al final sí) → notificación a Yeff (0072). La pide el propio cliente justo
// después; la base solo devuelve los teléfonos del coach si la sesión es suya, el cambio importa y no se avisó ya.
export async function POST(req: NextRequest) {
  const { bookingId } = (await req.json().catch(() => ({}))) as { bookingId?: string };
  if (!bookingId || !/^[0-9a-f-]{36}$/i.test(bookingId)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!pushConfigured()) return NextResponse.json({ ok: true, sent: 0 });
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { data } = await supabase.rpc("booking_answer_targets", { p_booking: bookingId });
  const rows = (data ?? []) as (Target & { client_name: string; starts_at: string; reply: string; note: string | null })[];
  if (!rows.length) return NextResponse.json({ ok: true, sent: 0 });
  const r = rows[0], when = new Date(r.starts_at).toLocaleString("es", { weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Bogota" });
  const dead = await sendPush(rows.map(({ endpoint, p256dh, auth: a }) => ({ endpoint, p256dh, auth: a })), r.reply === "no"
    ? { title: `${r.client_name} no puede ir a su sesión`, body: `${when}.${r.note ? ` "${r.note}"` : ""} El horario sigue reservado hasta que lo canceles.`, url: "/coach#sesiones", tag: `bka-${bookingId}` }
    : { title: `${r.client_name} sí puede ir a su sesión`, body: `${when}. Antes había dicho que no.`, url: "/coach#sesiones", tag: `bka-${bookingId}` });
  if (dead.length) await supabase.rpc("prune_push", { p_endpoints: dead });
  return NextResponse.json({ ok: true, sent: rows.length - dead.length });
}
