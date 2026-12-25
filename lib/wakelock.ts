"use client";
// Mantener la pantalla encendida mientras haya un reloj andando: cronómetro por tiempo, descanso (grande o pequeño) y temporizador.
// 25-dic (pedido de Cristian: "que el teléfono no se suspenda"): un solo permiso compartido para toda la app. Antes cada reloj pedía el
// suyo, el descanso pequeño no lo pedía, y si el teléfono lo negaba o lo soltaba no se volvía a pedir.
//  - iPhone: Safari desde iOS 16.4; con la app en la pantalla de inicio, solo desde iOS 18.4 (WebKit 254545). Al volver a la app, iOS
//    puede negarlo la primera vez (WebKit 255363): por eso se reintenta cada 4 s y con cada toque.
//  - Al salir de la app o bloquear con el botón, el teléfono lo suelta siempre; se recupera al volver.
import { useEffect } from "react";

type Lock = EventTarget & { release: () => Promise<void> };
type WL = { request: (t: "screen") => Promise<Lock> };
let users = 0, lock: Lock | null = null, asking = false, timer: ReturnType<typeof setInterval> | null = null;

async function ask() {
  const wl = (navigator as unknown as { wakeLock?: WL }).wakeLock;
  if (!wl || !users || lock || asking || document.visibilityState !== "visible") return;
  asking = true;
  try {
    const l = await wl.request("screen");
    if (!users) void l.release().catch(() => {});   // el reloj se cerró mientras el teléfono respondía
    else { lock = l; l.addEventListener("release", () => { if (lock === l) lock = null; }); }
  } catch { /* negado: se vuelve a intentar */ } finally { asking = false; }
}
const again = () => void ask();
function start() { document.addEventListener("visibilitychange", again); window.addEventListener("pointerdown", again); timer = setInterval(again, 4000); again(); }
function stop() { document.removeEventListener("visibilitychange", again); window.removeEventListener("pointerdown", again); if (timer) clearInterval(timer); timer = null; const l = lock; lock = null; void l?.release().catch(() => {}); }

export function useWakeLock(on = true) {
  useEffect(() => { if (!on) return; if (++users === 1) start(); return () => { if (--users === 0) stop(); }; }, [on]);
}
