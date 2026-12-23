"use client";
import { useEffect, useRef, useState } from "react";
import { SignOutButton } from "@/components/SignOutButton";
import { initials } from "@/lib/format";
import { ClientSettings } from "@/components/portal/ClientSettings";
// Perfil en celular: el círculo con las iniciales abre un menú pequeño con "Cerrar sesión" (y, en el cliente, "Ajustes", 23-dic).
export function ProfileMenu({ name, role, settings }: { name: string; role: string; settings?: boolean }) {
  const [open, setOpen] = useState(false), [cfg, setCfg] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="pm" ref={box}>
      <button type="button" className="pm-btn" aria-label="Mi perfil" aria-expanded={open} onClick={() => setOpen((v) => !v)}>{initials(name)}</button>
      {open && <div className="pm-menu" role="menu">
        <div className="pm-who"><b>{name || role}</b><span>{role}</span></div>
        {settings && <button type="button" className="pm-item" role="menuitem" onClick={() => { setOpen(false); setCfg(true); }}>Ajustes</button>}
        <SignOutButton className="pm-out" role="menuitem" />
      </div>}
      {cfg && <ClientSettings onClose={() => setCfg(false)} />}
    </div>
  );
}
