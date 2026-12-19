"use client";
// 19-dic (pedido de Cristian, celular): al escribir, el teclado sube la página; al cerrarlo la página quedaba donde la dejó el teclado
// y uno se perdía. Y el menú de abajo se subía encima del teclado. Ahora, solo en pantallas táctiles:
//  - Al tocar un campo se recuerda dónde estaba la página; al cerrar el teclado (ningún campo de texto con foco) vuelve ahí.
//    Pasar de un campo a otro no cuenta como cerrar. Dentro de una ventana (formulario) no se toca la página de atrás.
//  - Mientras hay un campo de texto con foco, <html> lleva la clase kb-open y el menú de abajo se esconde (globals.css).
import { useEffect } from "react";

const NOT_TEXT = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file", "image"]);
export const isTextField = (el: EventTarget | Element | null): el is HTMLElement =>
  el instanceof HTMLElement && (el.tagName === "TEXTAREA" || el.isContentEditable || (el.tagName === "INPUT" && !NOT_TEXT.has((el as HTMLInputElement).type)));

export function KeyboardCare() {
  useEffect(() => {
    if (!window.matchMedia?.("(pointer: coarse)").matches) return;
    const root = document.documentElement;
    let saved: { y: number; path: string } | null = null, t = 0, wait = 0;
    const remember = (el: EventTarget | null) => {
      if (!isTextField(el) || saved || (el as HTMLElement).closest("[role=dialog]")) return;
      saved = { y: window.scrollY, path: location.pathname };
    };
    // pointerdown llega antes del foco y antes de que el teclado mueva la página
    const onDown = (e: PointerEvent) => { if (isTextField(e.target)) remember(e.target); else if (!isTextField(document.activeElement)) saved = null; };
    const onIn = (e: FocusEvent) => { if (!isTextField(e.target)) return; clearTimeout(t); clearTimeout(wait); remember(e.target); root.classList.add("kb-open"); };
    const onOut = () => {
      clearTimeout(t);
      t = window.setTimeout(() => {
        if (isTextField(document.activeElement)) return;   // pasó a otro campo: el teclado sigue abierto
        root.classList.remove("kb-open");
        const s = saved; saved = null;
        if (!s || s.path !== location.pathname || root.classList.contains("overlay-open")) return;
        // Esperar a que el teclado termine de bajar (la pantalla visible vuelve a su alto) y luego volver a donde estaba.
        const vv = window.visualViewport, started = Date.now();
        const back = () => { if (Math.abs(window.scrollY - s.y) > 2) window.scrollTo({ top: s.y, behavior: "smooth" }); };
        const check = () => {
          if (isTextField(document.activeElement)) return;
          if (!vv || vv.height >= window.innerHeight - 60 || Date.now() - started > 700) back(); else wait = window.setTimeout(check, 60);
        };
        wait = window.setTimeout(check, 80);
      }, 50);
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => { document.removeEventListener("pointerdown", onDown, true); document.removeEventListener("focusin", onIn); document.removeEventListener("focusout", onOut); clearTimeout(t); clearTimeout(wait); root.classList.remove("kb-open"); };
  }, []);
  return null;
}
