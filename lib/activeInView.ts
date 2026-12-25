"use client";
// 25-dic: en un menú que se desliza de lado, deja a la vista la opción activa (antes, "Progreso" o "Hábitos" quedaban escondidos a la
// derecha). Mueve solo la fila, nunca la página.
import { useEffect, useRef } from "react";
export function useActiveInView<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const box = ref.current, on = box?.querySelector<HTMLElement>(".active"); if (!box || !on) return;
    const a = box.getBoundingClientRect(), r = on.getBoundingClientRect();
    if (r.left < a.left + 8 || r.right > a.right - 8) box.scrollLeft += r.left - a.left - (a.width - r.width) / 2;
  }, [key]);
  return ref;
}
