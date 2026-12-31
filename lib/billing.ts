"use client";
// Pagos (0075, 31-dic): la cuenta de lo que le pagan a Yeff por fuera de la app. La app no cobra ni mueve dinero.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { db } from "@/lib/supabase/browser";
import { useToast } from "@/components/Providers";
import { addDays, PLAN_DAYS } from "@/lib/planmonth";
export const METHODS: [string, string][] = [["nequi", "Nequi"], ["daviplata", "Daviplata"], ["transferencia", "Transferencia"], ["efectivo", "Efectivo"], ["tarjeta", "Tarjeta"], ["otro", "Otro"]];
export const methodName = (m: string) => METHODS.find((x) => x[0] === m)?.[1] ?? "Otro";
export const cop = (n: number) => `$${Math.round(n).toLocaleString("es-CO")}`;
/** "250.000" mientras escribe. Solo dígitos, máximo 9. */
export const moneyInput = (t: string) => { const d = t.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9); return d ? Number(d).toLocaleString("es-CO") : ""; };
export const moneyValue = (t: string) => Number(t.replace(/\D/g, "")) || 0;
export const bogotaToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" });
/** Hasta cuándo queda el plan si se registra hoy. Misma cuenta que register_payment: vencido = desde hoy; antes de vencer = se suma. */
export const endsAfter = (planSince: string | null | undefined, months: number, today = bogotaToday()) => { const late = !planSince || addDays(planSince, PLAN_DAYS) <= today; return addDays(late ? today : addDays(planSince!, PLAN_DAYS), PLAN_DAYS * months); };
export type Payment = { id: string; clientId: string; clientName: string; amount: number; method: string; paidOn: string; months: number; plan: string | null; note: string | null };
export type Billing = { ready: boolean; payInfo: string | null; by: Record<string, { price: number | null; remindedAt: string | null }> };
type Raw = { id: string; client_id: string; amount: number; method: string; paid_on: string; months: number; plan_name: string | null; note: string | null; clients?: { profiles: { full_name: string } | null } | null };
type Err = { code?: string; message?: string };
const notReady = (e: Err) => e.code === "PGRST205" || e.code === "42P01" || /could not find the table/i.test(e.message ?? "");
const COLS = "id,client_id,amount,method,paid_on,months,plan_name,note,clients(profiles(full_name))";
const map = (r: Raw): Payment => ({ id: r.id, clientId: r.client_id, clientName: r.clients?.profiles?.full_name || "Cliente", amount: r.amount, method: r.method, paidOn: r.paid_on, months: r.months, plan: r.plan_name, note: r.note });

export const useBilling = (enabled = true) => useQuery({ queryKey: ["billing"], enabled, staleTime: 60_000, queryFn: async (): Promise<Billing> => {
  const { data, error } = await db().from("client_billing").select("client_id,price,reminded_at"); if (error) { if (notReady(error)) return { ready: false, payInfo: null, by: {} }; throw error; }
  const s = await db().from("coach_settings").select("pay_info").maybeSingle(); if (s.error) throw s.error;
  return { ready: true, payInfo: (s.data as { pay_info: string | null } | null)?.pay_info ?? null, by: Object.fromEntries((data as { client_id: string; price: number | null; reminded_at: string | null }[]).map((r) => [r.client_id, { price: r.price, remindedAt: r.reminded_at }])) };
} });
/** Pagos de un mes ("2026-12"). */
export const useMonthPayments = (month: string, enabled: boolean) => useQuery({ queryKey: ["payments", month], enabled, staleTime: 30_000, queryFn: async (): Promise<Payment[]> => {
  const [y, m] = month.split("-").map(Number), next = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01`;
  const { data, error } = await db().from("payments").select(COLS).is("voided_at", null).gte("paid_on", `${month}-01`).lt("paid_on", next).order("paid_on", { ascending: false }).order("created_at", { ascending: false }).limit(1000); if (error) throw error;
  return (data as unknown as Raw[]).map(map);
} });
export const useClientPayments = (clientId: string, enabled: boolean) => useQuery({ queryKey: ["payments", "client", clientId], enabled, staleTime: 30_000, queryFn: async (): Promise<Payment[]> => {
  const { data, error } = await db().from("payments").select(COLS).eq("client_id", clientId).is("voided_at", null).order("paid_on", { ascending: false }).order("created_at", { ascending: false }).limit(60); if (error) throw error;
  return (data as unknown as Raw[]).map(map);
} });
function useRefresh() { const qc = useQueryClient(); return () => Promise.all([["payments"], ["billing"], ["clients"], ["coach-attention"]].map((k) => qc.invalidateQueries({ queryKey: k }))); }
export function useRegisterPayment() {
  const toast = useToast(), refresh = useRefresh();
  return useMutation({
    mutationFn: async (v: { id: string; clientId: string; amount: number; method: string; paidOn: string; months: number; note: string }) => { const { error } = await db().rpc("register_payment", { p_id: v.id, p_client: v.clientId, p_amount: v.amount, p_method: v.method, p_paid_on: v.paidOn, p_months: v.months, p_note: v.note.trim() || null }); if (error) throw error; },
    onSuccess: (_d, v) => toast(v.months ? "Pago guardado y plan renovado" : "Pago guardado"),
    onError: (e: Err) => toast(e.message?.includes("no_plan") ? "Este cliente no tiene plan. Asígnale uno primero o guarda el pago sin renovar." : e.message?.includes("too_far") ? "Quedaría pagado a más de un año. Revisa los meses." : "No pudimos guardar el pago. Inténtalo de nuevo: no se guardará dos veces.", true),
    onSettled: refresh,
  });
}
export function useVoidPayment() {
  const toast = useToast(), refresh = useRefresh();
  return useMutation({ mutationFn: async (id: string) => { const { data, error } = await db().rpc("void_payment", { p_id: id }); if (error) throw error; return !!data; },
    onSuccess: (back) => toast(back ? "Pago deshecho. El plan volvió a su fecha anterior." : "Pago deshecho. La fecha del plan no cambió."), onError: () => toast("No pudimos deshacer el pago. Inténtalo de nuevo.", true), onSettled: refresh });
}
export function useSetPrice() {
  const toast = useToast(), refresh = useRefresh();
  return useMutation({ mutationFn: async (v: { clientId: string; price: number | null }) => { const { error } = await db().rpc("set_client_price", { p_client: v.clientId, p_price: v.price }); if (error) throw error; }, onSuccess: () => toast("Precio guardado"), onError: () => toast("No pudimos guardar el precio.", true), onSettled: refresh });
}
export function useMarkReminded() { const refresh = useRefresh(); return useMutation({ mutationFn: async (v: { clientId: string; payInfo?: string }) => { const a = await db().rpc("mark_pay_reminded", { p_client: v.clientId }); if (a.error) throw a.error; if (v.payInfo !== undefined) { const b = await db().rpc("set_pay_info", { p_text: v.payInfo }); if (b.error) throw b.error; } }, onSettled: refresh }); }
