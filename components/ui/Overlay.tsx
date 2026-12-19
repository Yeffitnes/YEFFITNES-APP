"use client";
// 19-dic (pedido de Cristian): "que el vídeo venga y no que uno vaya". Las ventanas (vídeos, formularios) se dibujaban dentro de la
// tarjeta donde se tocaba; esas tarjetas tienen una animación de entrada (transform) y, con eso, "position: fixed" queda pegado a
// la tarjeta y no a la pantalla: la ventana salía donde estaba la tarjeta y había que desplazarse para centrarla. Ahora:
//  - toBody: la ventana se dibuja directo en <body>, siempre centrada en la pantalla, vertical u horizontal.
//  - useOverlay: mientras está abierta la página de atrás no se mueve; al cerrar, todo queda donde estaba (el foco vuelve al botón
//    que la abrió sin desplazar la página).
import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

export function ToBody({ children }: { children: ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok ? createPortal(children, document.body) : null;
}

let open = 0, savedY = 0;
export function useOverlay(focusRef?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = document.documentElement, prev = document.activeElement as HTMLElement | null;
    if (open++ === 0) { savedY = window.scrollY; root.classList.add("overlay-open"); }
    const t = window.setTimeout(() => focusRef?.current?.focus({ preventScroll: true }), 0);
    return () => {
      clearTimeout(t);
      if (--open <= 0) {
        open = 0; root.classList.remove("overlay-open");
        if (Math.abs(window.scrollY - savedY) > 2) window.scrollTo({ top: savedY, behavior: "instant" as ScrollBehavior });
      }
      if (prev && prev !== document.body && document.contains(prev)) prev.focus({ preventScroll: true });
    };
  }, [focusRef]);
}
