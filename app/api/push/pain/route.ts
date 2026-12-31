import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { pushConfigured, sendPush, type Target } from "@/lib/push";
export const dynamic = "force-dynamic";
// "Me duele" (0074). kind "report": el cliente avisó → a Yeff. kind "answer": Yeff cambió el ejercicio o respondió → al cliente.
// La base decide a quién y si toca (una vez por aviso; otra si la molestia empeora).
const AREA: Record<string, string> = { cuello: "cuello", hombro: "hombro", codo: "codo", muneca: "muñeca", pecho: "pecho", espalda_alta: "espalda alta", espalda_baja: "espalda baja", abdomen: "abdomen", cadera: "cadera", rodilla: "rodilla", tobillo: "tobillo", otra: "otra zona" };
const LEVEL = ["", "leve", "moderada", "fuerte"];
export async function POST(req: NextRequest) {
  const { id, kind } = (await req.json().catch(() => ({}))) as { id?: string; kind?: string };
  if (!id || !/^[0-9a-f-]{36}$/i.test(id) || (kind !== "report" && kind !== "answer")) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!pushConfigured()) return NextResponse.json({ ok: true, sent: 0 });
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { data } = await supabase.rpc(kind === "report" ? "pain_coach_targets" : "pain_client_targets", { p_id: id });
  const rows = (data ?? []) as (Target & { client_name?: string; exercise: string; area?: string; level?: number; changed_to?: string | null; note?: string | null })[];
  if (!rows.length) return NextResponse.json({ ok: true, sent: 0 });
  const r = rows[0], msg = kind === "report"
    ? { title: `${r.client_name}: molestia ${LEVEL[r.level ?? 0]}`, body: `Le molesta: ${AREA[r.area ?? ""] ?? "otra zona"}, en ${r.exercise}.`, url: "/coach#molestias", tag: `pain-${id}` }
    : { title: r.changed_to ? "Yeff cambió tu ejercicio" : "Yeff respondió a tu molestia", body: [r.changed_to ? `${r.exercise} por ${r.changed_to}.` : "", r.note ?? ""].filter(Boolean).join(" "), url: "/inicio", tag: `pain-${id}` };
  const dead = await sendPush(rows.map(({ endpoint, p256dh, auth: a }) => ({ endpoint, p256dh, auth: a })), msg);
  if (dead.length) await supabase.rpc("prune_push", { p_endpoints: dead });
  return NextResponse.json({ ok: true, sent: rows.length - dead.length });
}
