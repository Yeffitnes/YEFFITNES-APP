"use client";
// 23-dic (pedido de Cristian): ajustes del cliente en este celular. Por ahora uno: cómo se ve el descanso entre series.
//   "big" (predeterminado): panel grande abajo, para verlo desde lejos. "small": la barra de siempre.
// Se guarda en el celular (localStorage); si el navegador no deja guardar, queda el predeterminado.
import { useSyncExternalStore } from "react";

export type RestView = "big" | "small";
const KEY = "yf.restView", EVT = "yf-prefs";
const read = (): RestView => { try { return localStorage.getItem(KEY) === "small" ? "small" : "big"; } catch { return "big"; } };
const sub = (cb: () => void) => { window.addEventListener(EVT, cb); window.addEventListener("storage", cb); return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); }; };
export function useRestView(): [RestView, (v: RestView) => void] {
  const v = useSyncExternalStore(sub, read, () => "big" as RestView);
  return [v, (n) => { try { localStorage.setItem(KEY, n); } catch { /* sin almacenamiento */ } window.dispatchEvent(new Event(EVT)); }];
}
