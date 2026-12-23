"use client";
// Mantener la pantalla encendida mientras se ve un reloj (cronómetro por tiempo y descanso grande), si el teléfono lo permite.
import { useEffect } from "react";

export function useWakeLock(on = true) {
  useEffect(() => {
    if (!on) return;
    let lock: { release: () => Promise<void> } | null = null, gone = false;
    const get = async () => { try { const wl = (navigator as unknown as { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock; if (wl && !gone && document.visibilityState === "visible") lock = await wl.request("screen"); } catch { /* sin permiso */ } };
    const vis = () => { if (document.visibilityState === "visible") void get(); };
    void get(); document.addEventListener("visibilitychange", vis);
    return () => { gone = true; document.removeEventListener("visibilitychange", vis); void lock?.release().catch(() => {}); };
  }, [on]);
}
