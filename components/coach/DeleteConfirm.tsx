"use client";
// Borrar con un toque y una confirmación (10-dic, pedido de Cristian: "eliminar debe ser muy sencillo"). Un botón discreto en rojo;
// al tocarlo, en el mismo lugar, una frase que dice qué se borra y qué no, y "Sí, eliminar". Sin ventanas encima de ventanas.
// tone "dark" para la cabecera oscura del plan; "light" para las ventanas blancas (ejercicio).
import { useState, type ReactNode } from "react";

const Trash = () => (
  <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 5.5h13M8 5.5V4h4v1.5M5.5 5.5l.8 10.5h7.4l.8-10.5M8.5 8.5v5M11.5 8.5v5" /></svg>);

export function DeleteConfirm({ label, message, confirm = "Sí, eliminar", busy, onConfirm, tone = "light", className = "" }:
  { label: string; message: ReactNode; confirm?: string; busy?: boolean; onConfirm: () => void; tone?: "light" | "dark"; className?: string }) {
  const [ask, setAsk] = useState(false);
  if (!ask) return <button type="button" className={`del-btn ${tone} ${className}`} onClick={() => setAsk(true)}><Trash />{label}</button>;
  return (
    <div className={`del-ask ${tone} ${className}`} role="alertdialog" aria-label={label}>
      <p>{message}</p>
      <div className="del-ask-acts">
        <button type="button" className="del-no" onClick={() => setAsk(false)} disabled={busy}>Cancelar</button>
        <button type="button" className="del-yes" onClick={onConfirm} disabled={busy} autoFocus>{busy ? "Eliminando…" : confirm}</button>
      </div>
    </div>);
}
