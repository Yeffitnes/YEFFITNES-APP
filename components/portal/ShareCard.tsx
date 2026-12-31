"use client";
// Compartir un logro como imagen (31-dic). La imagen ya está lista cuando toca "Compartir": en iPhone el menú solo se abre si se
// llama dentro del toque, sin esperar nada antes.
import { useEffect, useRef, useState } from "react";
import { drawShare, readPhoto, type ShareData, type ShareFormat } from "@/lib/sharecard";
import { ToBody, useOverlay } from "@/components/ui/Overlay";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/Providers";
type Out = { url: string; file: File };
export function ShareCard({ data, onClose }: { data: ShareData; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null), pick = useRef<HTMLInputElement>(null), toast = useToast(); useOverlay(btn);
  const [format, setFormat] = useState<ShareFormat>("story"), [weights, setWeights] = useState(true), [photo, setPhoto] = useState<HTMLImageElement | null>(null), [out, setOut] = useState<Out | null>(null), [err, setErr] = useState(false), [busy, setBusy] = useState(false), [can, setCan] = useState(false);
  const hasW = data.kind === "record" || data.volume > 0 || data.records.length > 0, frozen = useRef(data).current;
  useEffect(() => {
    let on = true; setErr(false);
    drawShare(frozen, { format, weights, photo }).then((b) => {
      if (!on) return; const file = new File([b], `yeffitness-${frozen.kind === "record" ? "record" : "entreno"}.jpg`, { type: "image/jpeg" });
      setCan(typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })); setOut({ url: URL.createObjectURL(b), file });
    }).catch(() => on && setErr(true));
    return () => { on = false; };
  }, [frozen, format, weights, photo]);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);
  const share = async () => { if (!out) return; try { await navigator.share({ files: [out.file] }); } catch (e) { if ((e as Error).name !== "AbortError") toast("No pudimos abrir el menú de compartir. Guarda la imagen y compártela.", true); } };
  const save = () => { if (!out) return; const a = document.createElement("a"); a.href = out.url; a.download = out.file.name; document.body.appendChild(a); a.click(); a.remove(); };
  const onPhoto = async (f?: File) => { if (!f) return; setBusy(true); try { setPhoto(await readPhoto(f)); } catch { toast("No pudimos abrir esa foto. Prueba con otra.", true); } finally { setBusy(false); if (pick.current) pick.current.value = ""; } };
  return (
    <ToBody>
      <div className="fx shr" role="dialog" aria-modal="true" aria-label="Compartir tu logro" onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") onClose(); }}>
        <div className="shr-top"><b>Comparte tu logro</b><button type="button" className="shr-x" aria-label="Cerrar" onClick={onClose}><Icon name="close" size={17} /></button></div>
        <div className={`shr-view ${format}`}>{err ? <p role="alert">No pudimos crear la imagen en este teléfono.</p> : out ? <img src={out.url} alt={data.kind === "record" ? `Récord en ${data.exercise}` : `Resumen de ${data.title}`} /> : <div className="shr-wait" aria-label="Creando la imagen" />}</div>
        <div className="shr-opts">
          <div className="shr-seg" role="group" aria-label="Formato">{([["story", "Historia"], ["post", "Publicación"]] as const).map(([k, t]) => <button key={k} type="button" aria-pressed={format === k} onClick={() => setFormat(k)}>{t}</button>)}</div>
          <button type="button" className="shr-chip" disabled={busy} onClick={() => (photo ? setPhoto(null) : pick.current?.click())}><Icon name={photo ? "close" : "image"} size={15} />{busy ? "Abriendo…" : photo ? "Quitar foto" : "Poner mi foto"}</button>
          {hasW && <button type="button" className="shr-chip" aria-pressed={!weights} onClick={() => setWeights(!weights)}>{weights ? "Ocultar pesos" : "Mostrar pesos"}</button>}
          <input ref={pick} type="file" accept="image/jpeg,image/png,image/webp" hidden aria-label="Elegir foto" onChange={(e) => void onPhoto(e.target.files?.[0])} />
        </div>
        <div className={`fx-acts${can ? " shr-two" : " one"}`}>
          {can && <button type="button" className="fx-btn" disabled={!out} onClick={save}>Guardar</button>}
          <button ref={btn} type="button" className="fx-btn fx-primary" disabled={!out} onClick={() => (can ? void share() : save())}>{can ? "Compartir" : "Guardar imagen"}</button>
        </div>
      </div>
    </ToBody>
  );
}
