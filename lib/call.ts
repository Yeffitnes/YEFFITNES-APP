"use client";
// "Entrar a la llamada" (0073, 31-dic). Yeff guarda su enlace una vez; el cliente lo recibe solo si tiene una sesión cercana.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/supabase/browser";
import { useToast } from "@/components/Providers";

export const JOIN_BEFORE_MS = 15 * 60_000;   // el botón aparece 15 min antes y se queda hasta que termina
export const canJoin = (b: { startsAt: string; duration: number }, now: Date) => { const s = new Date(b.startsAt).getTime(), t = now.getTime(); return t >= s - JOIN_BEFORE_MS && t < s + b.duration * 60_000; };

/** Enlace listo para guardar, o null si no es un enlace. Acepta lo que la gente pega: con espacios, sin https o con http, y también
 *  el texto completo de una invitación (toma el primer enlace). */
export function cleanUrl(raw: string): string | null {
  const t = raw.trim(); if (!t) return null;
  const hit = t.match(/https?:\/\/[^\s"<>]+/i)?.[0] ?? (/\s/.test(t) ? null : t); if (!hit) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(hit) && !/^https?:\/\//i.test(hit)) return null;
  try { const u = new URL(/^https?:\/\//i.test(hit) ? hit.replace(/^http:/i, "https:") : `https://${hit}`); return u.hostname.includes(".") && !u.username && u.href.length <= 500 && !/["<>\s]/.test(u.href) ? u.href : null; } catch { return null; }
}
export function callApp(url: string): string {
  let h = ""; try { h = new URL(url).hostname.replace(/^www\./, ""); } catch { return "Enlace"; }
  return h === "meet.google.com" ? "Google Meet" : /(^|\.)zoom\.(us|com)$/.test(h) ? "Zoom" : /(^|\.)teams\.(microsoft|live)\.com$/.test(h) ? "Microsoft Teams" : /(^|\.)(whatsapp\.com|wa\.me)$/.test(h) ? "WhatsApp" : h;
}
type Err = { code?: string; message?: string };
const notReady = (e: Err) => e.code === "PGRST205" || e.code === "PGRST202" || e.code === "42P01" || e.code === "42883" || /could not find/i.test(e.message ?? "");

/** Coach: su enlace. ready = la base ya tiene la 0073. */
export const useCallLink = () => useQuery({ queryKey: ["call-link"], staleTime: 60_000, queryFn: async (): Promise<{ ready: boolean; url: string | null }> => {
  const { data, error } = await db().from("coach_settings").select("call_url").maybeSingle();
  if (error) { if (notReady(error)) return { ready: false, url: null }; throw error; }
  return { ready: true, url: (data as { call_url: string | null } | null)?.call_url ?? null };
} });
export function useSaveCallLink() {
  const qc = useQueryClient(), toast = useToast();
  return useMutation({ mutationFn: async (url: string | null) => { const { error } = await db().rpc("set_call_url", { p_url: url ?? "" }); if (error) throw error; return url; },
    onSuccess: (url) => { qc.setQueryData(["call-link"], { ready: true, url }); toast(url ? "Enlace guardado" : "Enlace quitado"); }, onError: () => toast("No pudimos guardar el enlace. Inténtalo de nuevo.", true) });
}
/** Cliente: el enlace de su sesión de hoy o mañana (null si Yeff aún no lo pone). Cerca de la hora se vuelve a pedir cada minuto. */
export const useMyCall = (bookingId: string | undefined, near: boolean) => useQuery({ queryKey: ["my-call", bookingId ?? ""], enabled: !!bookingId, staleTime: 60_000, refetchInterval: near ? 60_000 : false, queryFn: async (): Promise<string | null> => {
  const { data, error } = await db().rpc("my_call_url"); if (error) { if (notReady(error)) return null; throw error; }
  return typeof data === "string" && data.startsWith("https://") ? data : null;
} });
