"use client";
// "Me duele" (0074, 31-dic): el cliente avisa una molestia en un ejercicio; Yeff la ve y lo cambia en todo su plan o le escribe.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/supabase/browser";
import { useToast } from "@/components/Providers";
export const AREAS: [string, string][] = [["rodilla", "Rodilla"], ["espalda_baja", "Espalda baja"], ["hombro", "Hombro"], ["muneca", "Muñeca"], ["codo", "Codo"], ["cadera", "Cadera"], ["tobillo", "Tobillo"], ["espalda_alta", "Espalda alta"], ["cuello", "Cuello"], ["pecho", "Pecho"], ["abdomen", "Abdomen"], ["otra", "Otra"]];
export const LEVELS: [1 | 2 | 3, string, string][] = [[1, "Leve", "Puedo seguir"], [2, "Moderada", "Me incomoda"], [3, "Fuerte", "Tuve que parar"]];
export const areaName = (a: string) => AREAS.find((x) => x[0] === a)?.[1] ?? "Otra";
export const levelName = (l: number) => LEVELS.find((x) => x[0] === l)?.[1] ?? "";
export type Pain = { id: string; clientId: string; clientName: string; itemId: string | null; exerciseId: string | null; exercise: string; area: string; level: number; note: string | null; status: "open" | "resolved" | "cancelled"; at: string; resolvedAt: string | null; coachNote: string | null; changedTo: string | null; changedCount: number; seen: boolean };
type Raw = { id: string; client_id: string; plan_item_id: string | null; exercise_id: string | null; exercise_name: string; area: string; level: number; note: string | null; status: Pain["status"]; created_at: string; resolved_at: string | null; coach_note: string | null; changed_to: string | null; changed_count: number; client_seen_at: string | null; clients?: { profiles: { full_name: string } | null } | null };
const COLS = "id,client_id,plan_item_id,exercise_id,exercise_name,area,level,note,status,created_at,resolved_at,coach_note,changed_to,changed_count,client_seen_at";
const map = (r: Raw): Pain => ({ id: r.id, clientId: r.client_id, clientName: r.clients?.profiles?.full_name || "Cliente", itemId: r.plan_item_id, exerciseId: r.exercise_id, exercise: r.exercise_name, area: r.area, level: r.level, note: r.note, status: r.status, at: r.created_at, resolvedAt: r.resolved_at, coachNote: r.coach_note, changedTo: r.changed_to, changedCount: r.changed_count, seen: !!r.client_seen_at });
type Err = { code?: string; message?: string };
const notReady = (e: Err) => e.code === "PGRST205" || e.code === "42P01" || /could not find the table/i.test(e.message ?? "");

/** Cliente: sus avisos abiertos y lo que Yeff le respondió en los últimos 7 días. null = la base aún no tiene la 0074. */
export const useMyPains = (clientId: string) => useQuery({ queryKey: ["my-pains", clientId], enabled: !!clientId, staleTime: 60_000, queryFn: async (): Promise<Pain[] | null> => {
  const { data, error } = await db().from("pain_reports").select(COLS).eq("client_id", clientId).in("status", ["open", "resolved"]).gte("updated_at", new Date(Date.now() - 30 * 86_400_000).toISOString()).order("created_at", { ascending: false }).limit(40);
  if (error) { if (notReady(error)) return null; throw error; }
  return (data as unknown as Raw[]).map(map);
} });
/** Coach: los abiertos de todos, primero los más fuertes; o la historia de un cliente. */
export const useOpenPains = (enabled = true) => useQuery({ queryKey: ["pains", "open"], enabled, staleTime: 30_000, refetchInterval: 120_000, queryFn: async (): Promise<Pain[]> => {
  const { data, error } = await db().from("pain_reports").select(`${COLS},clients(profiles(full_name))`).eq("status", "open").order("created_at", { ascending: false }).limit(100);
  if (error) { if (notReady(error)) return []; throw error; }
  return (data as unknown as Raw[]).map(map).sort((a, b) => b.level - a.level || b.at.localeCompare(a.at));
} });
export const useClientPains = (clientId: string) => useQuery({ queryKey: ["pains", clientId], enabled: !!clientId, staleTime: 30_000, queryFn: async (): Promise<Pain[]> => {
  const { data, error } = await db().from("pain_reports").select(`${COLS},clients(profiles(full_name))`).eq("client_id", clientId).neq("status", "cancelled").order("created_at", { ascending: false }).limit(30);
  if (error) { if (notReady(error)) return []; throw error; }
  return (data as unknown as Raw[]).map(map);
} });
const push = (id: string, kind: "report" | "answer") => { void fetch("/api/push/pain", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, kind }) }).catch(() => {}); };

export function useReportPain(clientId: string) {
  const qc = useQueryClient(), toast = useToast();
  return useMutation({
    mutationFn: async (v: { itemId: string; area: string; level: number; note: string }) => { const { data, error } = await db().rpc("report_pain", { p_item: v.itemId, p_area: v.area, p_level: v.level, p_note: v.note.trim() || null }); if (error) throw error; return data as string; },
    onSuccess: (id) => { push(id, "report"); toast("Listo, Yeff ya lo sabe"); },
    onError: (e: Err) => toast(e.message?.includes("too_many") ? "Ya avisaste varias molestias hoy. Escríbele a Yeff por Mensajes." : "No pudimos avisarle a Yeff. Revisa tu conexión e inténtalo de nuevo.", true),
    onSettled: () => qc.invalidateQueries({ queryKey: ["my-pains", clientId] }),
  });
}
/** "Ya no me duele" (retira el aviso) y "Entendido" (vio la respuesta de Yeff). */
export function useClosePain(clientId: string) {
  const qc = useQueryClient(), toast = useToast(), key = ["my-pains", clientId];
  return useMutation({
    mutationFn: async (v: { id: string; how: "cancel" | "seen" }) => { const { error } = await db().rpc(v.how === "cancel" ? "cancel_pain" : "see_pain", { p_id: v.id }); if (error) throw error; },
    onMutate: async (v) => { await qc.cancelQueries({ queryKey: key }); const prev = qc.getQueryData<Pain[] | null>(key); qc.setQueryData<Pain[] | null>(key, (l) => (l ? (v.how === "cancel" ? l.filter((p) => p.id !== v.id) : l.map((p) => (p.id === v.id ? { ...p, seen: true } : p))) : l)); return { prev }; },
    onError: (_e, _v, c) => { if (c) qc.setQueryData(key, c.prev); toast("No pudimos guardarlo. Inténtalo de nuevo.", true); },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}
export function useResolvePain() {
  const qc = useQueryClient(), toast = useToast();
  return useMutation({
    mutationFn: async (v: { pain: Pain; toId: string | null; note: string }) => { const { data, error } = await db().rpc("resolve_pain", { p_id: v.pain.id, p_to: v.toId, p_note: v.note.trim() || null }); if (error) throw error; return Number(data ?? 0); },
    onSuccess: (n, v) => { if (v.toId || v.note.trim()) push(v.pain.id, "answer"); void qc.invalidateQueries({ queryKey: ["plans-of", v.pain.clientId] });
      toast(v.toId ? `Ejercicio cambiado en ${n} día${n === 1 ? "" : "s"} de su plan` : v.note.trim() ? "Respuesta enviada" : "Marcado como atendido"); },
    onError: (e: Err) => toast(e.message?.includes("not_open") ? "Este aviso ya estaba atendido o tu cliente lo retiró." : e.message?.includes("not_in_plan") ? "Ese ejercicio ya no está en su plan. Respóndele con un mensaje." : "No pudimos guardarlo. Inténtalo de nuevo.", true),
    onSettled: () => qc.invalidateQueries({ queryKey: ["pains"] }),
  });
}
