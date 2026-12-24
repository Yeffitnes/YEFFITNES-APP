"use client";
import { useEffect, useRef, useState } from "react";
import { useDeleteExercise, useExerciseUsage, useExercises, useSaveExercise, type Ex } from "@/lib/queries";
import { DeleteConfirm } from "./DeleteConfirm";
import { CountMode } from "./RoutineForm";
import { DurationInput } from "./DurationInput";
import { MAX_SECONDS, MIN_SECONDS, durText } from "@/lib/duration";
import { useWorkspaceId } from "@/components/Providers";
import { Modal, Skeleton } from "@/components/ui/Modal";
import { CatalogTop } from "./CatalogTop";
import { isBunnyRef } from "@/lib/video-poster";
import { CatalogVideoField, initVideoSrc, readVideoSrc } from "./CatalogVideoField";
import { EQUIPMENT, MUSCLES, equipOf, exImage, muscleOf, norm, options } from "@/lib/exmeta";
import { ExPic } from "@/components/ExPic";
import { Icon } from "@/components/ui/Icon";
import { uploadExerciseImage } from "@/lib/exercise-image";
// Vista compacta por filtro (pedido de Cristian, 30-oct): en el celular salía un ejercicio por pantalla. Jeff puede compactar
// cada filtro (Todos, Tren superior…) por separado. Desde el 30-oct (noche) arranca COMPACTA (a Cristian le gustó más en el celular);
// si Jeff pone "Normal" en un filtro, eso se recuerda en ESTE navegador.
const VIEW_KEY = "yf-ex-view";
const readViews = (): Record<string, boolean> => { try { return JSON.parse(localStorage.getItem(VIEW_KEY) ?? "{}") as Record<string, boolean>; } catch { return {}; } };
const CATS: [string, string][] = [["all", "Todos"], ["upper", "Tren superior"], ["lower", "Tren inferior"], ["core", "Core"], ["cardio", "Cardio"], ["video", "Con vídeo"]];
export function ExercisesView() {
  const { data, isPending, isError, refetch } = useExercises();
  const [f, setF] = useState("all"), [q, setQ] = useState(""), [mu, setMu] = useState(""), [eq, setEq] = useState("");
  const [edit, setEdit] = useState<Ex | "new" | null>(null), [views, setViews] = useState<Record<string, boolean>>({});
  useEffect(() => setViews(readViews()), []);   // después de abrir (no al dibujar en el servidor)
  const compact = views[f] ?? true;
  const setCompact = (on: boolean) => { const n = { ...views, [f]: on }; setViews(n); try { localStorage.setItem(VIEW_KEY, JSON.stringify(n)); } catch { /* sin almacenamiento */ } };
  const items = data ?? [];
  // Filtros (28-oct): zona + músculo + equipo + búsqueda, combinables. Así Jeff ve rápido qué tiene para cada grupo al armar rutinas.
  const byZone = items.filter((e) => f === "all" || (f === "video" ? !!e.videoRef : e.category === f));
  const muOpts = options(byZone.map((e) => muscleOf(e.muscle)), MUSCLES), eqOpts = options(byZone.map((e) => equipOf(e.equipment)), EQUIPMENT);
  const list = byZone.filter((e) => (!mu || muscleOf(e.muscle) === mu) && (!eq || equipOf(e.equipment) === eq)
    && (norm(e.name).includes(norm(q)) || norm(e.muscle).includes(norm(q))));
  const filtered = f !== "all" || !!mu || !!eq || !!q.trim();
  return (
    <div>
      <CatalogTop tab="ejercicios" sub={`${items.length} ejercicios · contenido reutilizable en todas las rutinas`} addLabel="Nuevo ejercicio" onAdd={() => setEdit("new")} />
      <div className="filter-row">
        <div className="search-box"><svg viewBox="0 0 20 20"><circle cx="9" cy="9" r="5.5" /><line x1="13.2" y1="13.2" x2="17" y2="17" /></svg><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o músculo..." aria-label="Buscar ejercicio" /></div>
        {CATS.map(([k, t]) => <button key={k} onClick={() => { setF(k); setMu(""); setEq(""); }} className={`filter-chip${f === k ? " active" : ""}`}>{t}</button>)}
      </div>
      {!!items.length && <div className="ex-filters">
        <FilterDrop label="Músculo" value={mu} opts={muOpts} onPick={setMu} />
        <FilterDrop label="Equipo" value={eq} opts={eqOpts} onPick={setEq} />
        <span className="ex-count">{list.length} de {items.length}</span>
        {filtered && <button type="button" className="ex-clear" onClick={() => { setF("all"); setMu(""); setEq(""); setQ(""); }}>Quitar filtros</button>}
        <div className="ex-view" role="group" aria-label="Tamaño de la galería">
          <button type="button" aria-pressed={!compact} className={!compact ? "on" : ""} onClick={() => setCompact(false)}><Icon name="rows" size={13} />Normal</button>
          <button type="button" aria-pressed={compact} className={compact ? "on" : ""} onClick={() => setCompact(true)}><Icon name="grid" size={13} />Compacta</button>
        </div>
      </div>}
      {isPending && <Skeleton />}
      {isError && <div className="card"><p role="alert" style={{ fontSize: 14 }}>No pudimos cargar los ejercicios. <button className="filter-chip" onClick={() => refetch()}>Reintentar</button></p></div>}
      {data && !items.length && <div className="card"><p style={{ fontSize: 14, color: "var(--text-dim)" }}>Aún no hay ejercicios. Crea el primero con “Nuevo ejercicio”: después los podrás usar en todas tus rutinas.</p></div>}
      {data && !!items.length && !list.length && <div className="card"><p style={{ fontSize: 14, color: "var(--text-dim)" }}>Ningún ejercicio coincide con ese filtro.</p></div>}
      <div className={`ex-grid${compact ? " compact" : ""}`}>{list.map((e) => (
        <div key={e.id} className="ex-card" role="button" tabIndex={0} onClick={() => setEdit(e)} onKeyDown={(k) => k.key === "Enter" && setEdit(e)}>
          <div className={`ex-thumb${e.videoRef || e.image ? "" : " no-video"}${e.image ? " has-pic" : ""}`}><ExPic image={e.image} name={e.name} size={180} className="cover" />{e.videoRef ? <div className="ex-thumb-play"><svg viewBox="0 0 20 20"><path d="M6 4l11 6-11 6V4z" /></svg></div> : !e.image && <svg viewBox="0 0 24 24"><path d="M6 4l11 6-11 6V4z" /></svg>}</div>
          <div className="ex-body"><div className="ex-name">{e.name}</div><div className="ex-used">{e.used ? `Usado en ${e.used} ${e.used === 1 ? "rutina" : "rutinas"}` : "Sin usar aún"}</div>
            <div className="ex-tags">{e.muscle && <span className="ex-tag">{e.muscle}</span>}{e.equipment && <span className="ex-tag">{e.equipment}</span>}{e.suggSeconds ? <span className="ex-tag time"><Icon name="clock" size={11} />Por tiempo · {durText(e.suggSeconds)}</span> : null}{!!e.alts?.length && <span className="ex-tag alt" title="Sustitutos aprobados"><Icon name="swap" size={11} />{e.alts.length} {e.alts.length === 1 ? "sustituto" : "sustitutos"}</span>}</div>
            <div className="ex-diff">{[1, 2, 3].map((n) => <span key={n} className={n <= e.difficulty ? "filled" : ""} />)}</div></div>
        </div>))}</div>
      {edit && <ExerciseModal ex={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}
// Filtro desplegable con el mismo estilo de los chips (pedido de Cristian, 29-oct: los selectores nativos se veían feos).
// Cerrado: "Músculo" con flecha. Elegido: "Pecho" en negro con brillo rojo y una × para quitarlo. Abierto: las opciones con su conteo.
function FilterDrop({ label, value, opts, onPick }: { label: string; value: string; opts: { v: string; n: number }[]; onPick: (v: string) => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent | TouchEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away); document.addEventListener("touchstart", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("touchstart", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const pick = (v: string) => { onPick(v); setOpen(false); };
  return (
    <div className="fdrop" ref={box}>
      <div className={`fdrop-btn${value ? " on" : ""}`}>
        <button type="button" className="fdrop-main" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((x) => !x)}><span className="fdrop-lbl">{value || label}</span>{!value && <Icon name="down" size={12} />}</button>
        {value && <button type="button" className="fdrop-x" aria-label={`Quitar filtro de ${label.toLowerCase()}`} onClick={() => pick("")}><Icon name="close" size={11} stroke={2.4} /></button>}
      </div>
      {open && <div className="fdrop-pop" role="listbox" aria-label={label}>
        <div className="fdrop-head">{label}</div>
        <button type="button" role="option" aria-selected={!value} className={`fdrop-opt${!value ? " on" : ""}`} onClick={() => pick("")}>Todos</button>
        {opts.map((o) => <button key={o.v} type="button" role="option" aria-selected={value === o.v} className={`fdrop-opt${value === o.v ? " on" : ""}`} onClick={() => pick(o.v)}>{o.v}<b>{o.n}</b></button>)}
        {!opts.length && <p className="fdrop-empty">No hay opciones con este filtro.</p>}
      </div>}
    </div>
  );
}
function ExerciseModal({ ex, onClose }: { ex: Ex | null; onClose: () => void }) {
  const save = useSaveExercise(useWorkspaceId()), del = useDeleteExercise(), all = useExercises().data ?? [];
  // Sustitutos (0044): hasta 2 ejercicios que el cliente puede usar si la máquina está ocupada. Sin la 0044 corrida, el campo no sale.
  const altsOn = all.some((e) => e.alts !== undefined), [alts, setAlts] = useState<string[]>(ex?.alts ?? []);
  const [v, setV] = useState({ name: ex?.name ?? "", category: ex?.category ?? "other", muscle: ex?.muscle ?? "", equipment: ex?.equipment ?? "", difficulty: ex?.difficulty ?? 1, instructions: ex?.instructions ?? "", image: ex?.image ?? null as string | null, sets: ex ? (ex.suggSets ? String(ex.suggSets) : "") : "3", reps: ex ? ex.suggReps ?? "" : "15-20", secs: ex?.suggSeconds ?? 30, timed: !!ex?.suggSeconds });   // nuevo: el estándar de Yeff (22-nov)
  const ws = useWorkspaceId(), [up, setUp] = useState(false);
  const uploaded = isBunnyRef(ex?.videoRef), [video, setVideo] = useState(() => initVideoSrc(uploaded ? null : ex?.videoRef, uploaded));
  const pickImg = async (f: File | null) => { if (!f) return; setErr(""); setUp(true); try { set({ image: await uploadExerciseImage(ws, f) }); } catch { setErr("No pudimos subir la imagen. Prueba con otra foto (JPG o PNG)."); } finally { setUp(false); } };
  const [err, setErr] = useState("");
  const set = (p: Partial<typeof v>) => setV({ ...v, ...p });
  const submit = () => {
    if (!v.name.trim()) return setErr("Escribe el nombre del ejercicio.");
    const vs = readVideoSrc(video, uploaded); if (vs.error) return setErr(vs.error);
    const ss = v.sets.trim() ? Number(v.sets) : null; if (ss != null && !(ss >= 1 && ss <= 10)) return setErr("Las series sugeridas van de 1 a 10.");
    const timed = v.timed, sec = timed ? v.secs : null;
    if (timed && !(sec! >= MIN_SECONDS && sec! <= MAX_SECONDS)) return setErr("El tiempo va de 5 segundos a 4 horas.");
    setErr(""); save.mutate({ id: ex?.id, name: v.name.trim(), category: v.category, muscle: v.muscle.trim(), equipment: v.equipment.trim(), difficulty: v.difficulty, instructions: v.instructions.trim(), videoRef: vs.videoRef, file: vs.file, keepUploaded: vs.keepUploaded, image: v.image, suggSets: ss, suggReps: timed ? durText(sec!) : v.reps, suggSeconds: timed ? sec : ex?.suggSeconds ? null : undefined, alts: altsOn ? alts : undefined }, { onSuccess: onClose });
  };
  const F = (label: string, node: React.ReactNode) => <div className="modal-field"><label>{label}</label>{node}</div>;
  return (
    <Modal title={ex ? "Editar ejercicio" : "Nuevo ejercicio"} sub="Se podrá usar en todas tus rutinas." onClose={onClose}>
      {F("Nombre", <input autoFocus value={v.name} onChange={(e) => set({ name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="Ej. Press banca" />)}
      <div className="modal-row2">
        {F("Zona", <select value={v.category} onChange={(e) => set({ category: e.target.value })}><option value="upper">Tren superior</option><option value="lower">Tren inferior</option><option value="core">Core</option><option value="cardio">Cardio</option><option value="other">Otro</option></select>)}
        {F("Dificultad", <select value={v.difficulty} onChange={(e) => set({ difficulty: Number(e.target.value) })}><option value={1}>Baja</option><option value={2}>Media</option><option value={3}>Alta</option></select>)}
      </div>
      <div className="modal-row2">
        {F("Músculo principal", <><input list="ex-muscles" value={v.muscle} onChange={(e) => set({ muscle: e.target.value })} placeholder="Ej. Pecho" /><datalist id="ex-muscles">{MUSCLES.map((m) => <option key={m} value={m} />)}</datalist></>)}
        {F("Equipo", <><input list="ex-equip" value={v.equipment} onChange={(e) => set({ equipment: e.target.value })} placeholder="Ej. Barra" /><datalist id="ex-equip">{EQUIPMENT.map((m) => <option key={m} value={m} />)}</datalist></>)}
      </div>
      {/* 0069 (23-dic): aquí se decide si el ejercicio va por repeticiones o por tiempo (plancha, saltar cuerda, escaleras…).
          Por tiempo, al ponerlo en una rutina sale solo en "Tiempo" y al cliente le aparece el cronómetro. */}
      <div className="modal-field ex-count"><label>Cómo se cuenta</label>
        <CountMode n={1} timed={v.timed} onChange={(t) => set({ timed: t })} />
        <p className="modal-cap-hint">{v.timed ? "Por tiempo: no lleva peso ni repeticiones. Al cliente le sale un cronómetro con 5 s para prepararse." : "Por repeticiones: el cliente anota repeticiones y peso en cada serie."}</p>
      </div>
      <div className="modal-row2">
        {F("Series sugeridas", <input inputMode="numeric" value={v.sets} onChange={(e) => set({ sets: e.target.value.replace(/[^0-9]/g, "").slice(0, 2) })} placeholder="Ej. 3" />)}
        {v.timed
          ? F("Tiempo por serie", <DurationInput live label="Tiempo por serie" seconds={v.secs} onCommit={(n) => set({ secs: n })} />)
          : F("Repeticiones sugeridas", <input value={v.reps} maxLength={24} onChange={(e) => set({ reps: e.target.value })} placeholder="Ej. 8-12" />)}
      </div>
      <div className="modal-field"><label>Imagen del ejercicio</label>
        <div className="exm-img">
          {exImage(v.image) ? <ExPic image={v.image} name={v.name || "Ejercicio"} size={88} className="exm-prev" /> : <div className="exm-empty">Sin imagen</div>}
          <div className="exm-acts">
            <label className="filter-chip" style={{ cursor: up ? "wait" : "pointer" }}>{up ? "Subiendo…" : v.image ? "Cambiar imagen" : "Subir imagen"}<input type="file" accept="image/*" hidden disabled={up} onChange={(e) => { void pickImg(e.target.files?.[0] ?? null); e.target.value = ""; }} /></label>
            {v.image && <button type="button" className="filter-chip" onClick={() => set({ image: null })}>Quitar</button>}
            <span className="exm-hint">Cuadrada, con el ejercicio bien visible. La app la reduce a 360 px.</span>
          </div>
        </div></div>
      {altsOn && <div className="modal-field"><label>Sustitutos si la máquina está ocupada (hasta 2)</label>
        <AltPicker all={all} self={ex?.id ?? null} muscle={v.muscle} value={alts} onChange={setAlts} />
        <span className="exm-hint">El cliente lo cambia él mismo en su rutina de hoy y tú ves que lo cambió.</span></div>}
      <CatalogVideoField label="Vídeo de técnica (opcional)" value={video} onChange={setVideo} uploaded={uploaded} playParam={uploaded && ex ? `exvideo=${ex.videoRef}` : null} onError={setErr} />
      {F("Instrucciones (opcional)", <textarea value={v.instructions} onChange={(e) => set({ instructions: e.target.value })} />)}
      {err && <p role="alert" style={{ color: "var(--danger)", fontSize: 12.5, marginTop: 12 }}>{err}</p>}
      <div className="modal-actions"><button className="modal-btn ghost" onClick={onClose}>Cancelar</button><button className="modal-btn primary" disabled={save.isPending} onClick={submit}>{save.isPending ? "Guardando…" : "Guardar"}</button></div>
      {/* 10-dic: "Eliminar" de verdad (antes "Archivar"). Dice en qué rutinas y planes está, porque se quita de ahí también. */}
      {ex && <div className="ex-del"><DeleteConfirm label="Eliminar ejercicio" busy={del.isPending} onConfirm={() => del.mutate(ex.id, { onSuccess: onClose })} message={<ExUsageText id={ex.id} name={ex.name} />} /></div>}
    </Modal>
  );
}
function ExUsageText({ id, name }: { id: string; name: string }) {
  const u = useExerciseUsage(id).data, parts: string[] = [];
  if (u?.routines) parts.push(`${u.routines} ${u.routines === 1 ? "rutina" : "rutinas"}`);
  if (u?.clients) parts.push(`el plan de ${u.clients} ${u.clients === 1 ? "cliente" : "clientes"}`);
  return <>¿Eliminar <b>{name}</b>? {!u ? "Revisando dónde está…" : parts.length ? `Está en ${parts.join(" y en ")}: se quita de ahí también.` : "No está en ninguna rutina ni plan."} El historial de entrenos no se pierde.</>;
}
// Elegir 1 o 2 sustitutos: primero los del mismo músculo. Elegidos: chips en negro con brillo rojo y una × para quitarlos.
function AltPicker({ all, self, muscle, value, onChange }: { all: Ex[]; self: string | null; muscle: string; value: string[]; onChange: (v: string[]) => void }) {
  const name = (id: string) => all.find((e) => e.id === id)?.name ?? "Ejercicio archivado";
  const rest = all.filter((e) => e.id !== self && !value.includes(e.id)), mu = muscleOf(muscle);
  const same = mu ? rest.filter((e) => muscleOf(e.muscle) === mu) : [], other = rest.filter((e) => !same.includes(e));
  return (
    <div className="exm-alts">
      {value.map((id) => <span key={id} className="exm-alt">{name(id)}<button type="button" aria-label={`Quitar ${name(id)}`} onClick={() => onChange(value.filter((x) => x !== id))}><Icon name="close" size={10} stroke={2.4} /></button></span>)}
      {value.length < 2 && <select className="exm-alt-pick" value="" aria-label="Agregar sustituto" onChange={(e) => e.target.value && onChange([...value, e.target.value])}>
        <option value="">{value.length ? "Agregar otro" : "Agregar sustituto"}</option>
        {!!same.length && <optgroup label={`Mismo músculo (${mu})`}>{same.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>}
        <optgroup label={same.length ? "Otros" : "Ejercicios"}>{other.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}</optgroup>
      </select>}
    </div>
  );
}
