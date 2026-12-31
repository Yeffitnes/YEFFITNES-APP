"use client";
// Sesiones de hoy y de mañana para el panel de Yeff (22-nov, noche: "que lo primero que le salga sea la agenda"). Cada sesión se
// queda en la tarjeta hasta que termina. "Recordarle" manda un aviso al cliente (0063, una vez al día por sesión).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/supabase/browser";
import { useToast } from "@/components/Providers";
import { missingColumn } from "@/lib/fetchers";
import { agendaError, type BookingReply, type MyBooking } from "@/lib/queries";

export type SoonSession = { bookingId: string; startsAt: string; duration: number; kind: string; capacity: number; clientId: string; clientName: string; remindedToday: boolean; canRemind: boolean; reply: BookingReply; note: string | null; canReply: boolean };
const bogota = (d: Date | string) => new Date(d).toLocaleDateString("en-CA", { timeZone: "America/Bogota" });

export const useSoonSessions = (enabled = true) => useQuery({ queryKey: ["coach-upcoming", "soon"], enabled, staleTime: 20_000, refetchInterval: 60_000, queryFn: async (): Promise<SoonSession[]> => {
  const now = new Date(), until = new Date(now.getTime() + 2 * 86_400_000), since = new Date(now.getTime() - 4 * 3600_000);
  const q = (extra: string) => db().from("bookings").select(`id,status,client_id${extra},clients(profiles(full_name)),availability_slots!inner(starts_at,duration_min,kind,capacity)`)
    .eq("status", "confirmed").gte("availability_slots.starts_at", since.toISOString()).lt("availability_slots.starts_at", until.toISOString()).limit(200);
  let { data, error } = await q(",coach_reminded_at,client_reply,client_reply_note"), can = true, canReply = true;
  if (error && missingColumn(error)) { ({ data, error } = await q(",coach_reminded_at")); canReply = false; }   // base sin la 0072
  if (error && missingColumn(error)) { ({ data, error } = await q("")); can = false; }   // base sin la 0063
  if (error) throw error;
  type Raw = { id: string; client_id: string; coach_reminded_at?: string | null; client_reply?: BookingReply; client_reply_note?: string | null; clients: { profiles: { full_name: string } | null } | null; availability_slots: { starts_at: string; duration_min: number; kind: string; capacity: number } };
  const today = bogota(now), tomorrow = bogota(new Date(now.getTime() + 86_400_000));
  return (data as unknown as Raw[])
    .filter((b) => { const s = b.availability_slots, end = new Date(s.starts_at).getTime() + s.duration_min * 60_000, day = bogota(s.starts_at); return end > now.getTime() && (day === today || day === tomorrow); })
    .map((b) => ({ bookingId: b.id, startsAt: b.availability_slots.starts_at, duration: b.availability_slots.duration_min, kind: b.availability_slots.kind, capacity: b.availability_slots.capacity,
      clientId: b.client_id, clientName: b.clients?.profiles?.full_name || "Cliente", remindedToday: !!b.coach_reminded_at && bogota(b.coach_reminded_at) === today, canRemind: can,
      reply: b.client_reply ?? null, note: b.client_reply_note ?? null, canReply }))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
} });

export function useRemindSession() {
  const qc = useQueryClient(), toast = useToast();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const r = await fetch("/api/push/session-remind", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bookingId }) });
      if (!r.ok) throw new Error("failed"); return (await r.json()) as { sent: number; reason?: string };
    },
    onSuccess: (r) => toast(r.sent ? "Recordatorio enviado a su teléfono" : r.reason === "push_not_configured" ? "Los avisos no están configurados en este sitio." : "No tiene los avisos activos en su teléfono. Escríbele por Mensajes.", !r.sent),
    onError: () => toast("No pudimos enviar el recordatorio. Inténtalo de nuevo.", true),
    onSettled: () => qc.invalidateQueries({ queryKey: ["coach-upcoming"] }),
  });
}
export const isToday = (iso: string) => bogota(iso) === bogota(new Date());

// El cliente confirma su sesión o avisa que no puede (0072). Se ve al instante y, si falla, vuelve a como estaba. Después pide que
// le llegue la notificación a Yeff; la base decide si toca (solo del "no puedo", o si después dice que sí).
export function useAnswerBooking(clientId: string) {
  const qc = useQueryClient(), toast = useToast(), key = ["my-bookings", clientId];
  return useMutation({
    mutationFn: async (v: { id: string; reply: "yes" | "no"; note?: string }) => {
      const { error } = await db().rpc("answer_booking", { p_booking: v.id, p_reply: v.reply, p_note: v.note?.trim() || null }); if (error) throw error;
      void fetch("/api/push/booking-answer", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ bookingId: v.id }) }).catch(() => {});
    },
    onMutate: async (v) => {
      await qc.cancelQueries({ queryKey: key }); const prev = qc.getQueryData<MyBooking[]>(key);
      qc.setQueryData<MyBooking[]>(key, (l) => l?.map((b) => (b.id === v.id ? { ...b, reply: v.reply, note: v.reply === "no" ? v.note?.trim() || null : null } : b)));
      return { prev };
    },
    onError: (e, _v, c) => { if (c?.prev) qc.setQueryData(key, c.prev); toast(agendaError(e), true); },
    onSuccess: (_d, v) => toast(v.reply === "yes" ? "Listo, Yeff ya sabe que vas" : "Listo, le avisamos a Yeff"),
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });
}
