"use client";
import { useState } from "react";
import { PlanWait } from "./LockedPanel";
import { useClientNutrition, useLogs, useMe, useTrainingPlans, type PlanDay, type PlanItem, type TrainingPlan } from "@/lib/queries";
import { useProfile } from "@/components/Providers";
import { FeatureGate } from "@/components/FeatureGate";
import {} from "@/lib/features";
import { DAY_LONG, DAY_SHORT, todayWeekday, weekDates } from "@/lib/week";
import { gradient, initials } from "@/lib/format";
import { ExPic, ExPicViewer } from "@/components/ExPic";
import { VideoModal, PLAY_PATH, warmYoutube } from "./VideoModal";
import { BunnyModal, prefetchPlay } from "@/components/ui/BunnyModal";
import { MealChecklist } from "./MealChecklist";
import { RoutineVideo } from "./RoutineVideo";
import { isBunnyRef, ytThumb } from "@/lib/video-poster";
import { SsGroup, SsLetter, ssBlocks } from "@/components/Superset";
import { dayChips, dayIndex } from "./DayTitle";

const LEVELS = [["beginner", "Principiante"], ["intermediate", "Intermedio"], ["advanced", "Avanzado"]] as const;
function relReview(d: string) {
  const days = Math.round((new Date(`${d}T00:00:00`).getTime() - new Date(new Date().toDateString()).getTime()) / 86400000);
  if (days === 0) return "Hoy";
  if (days === 1) return "Mañana";
  if (days < 0) return `Hace ${-days} día${days === -1 ? "" : "s"}`;
  if (days < 14) return `En ${days} días`;
  return `En ${Math.round(days / 7)} semanas`;
}
// Nivel que fijó tu coach y por qué: la barra muestra dónde estás y hacia dónde puedes avanzar.
function LevelBlock({ level, reason }: { level: (typeof LEVELS)[number][0]; reason: string | null }) {
  const idx = LEVELS.findIndex(([k]) => k === level);
  return (
    <div className="level-block">
      <div className="level-head"><span className="level-tag">Tu nivel</span><b>{LEVELS[idx][1]}</b></div>
      <div className="level-steps" role="img" aria-label={`Nivel ${LEVELS[idx][1]}, paso ${idx + 1} de 3`}>{LEVELS.map(([k, l], i) => <span key={k} className={`level-step${i <= idx ? " on" : ""}${i === idx ? " now" : ""}`}><i />{l}</span>)}</div>
      {reason && <p className="level-reason"><b>Por qué:</b> {reason}</p>}
    </div>
  );
}
const REST_ICON = "M4 10a6 6 0 0 0 9 5.2A7 7 0 0 1 6.8 4 6 6 0 0 0 4 10z";
export function MiPlanView() {
  const { profileId, name } = useProfile(), me = useMe(profileId), cid = me.data?.id ?? "";
  const plans = useTrainingPlans(cid), logs = useLogs(cid);
  const [mode, setMode] = useState<"training" | "nutrition">("training");
  const wd = todayWeekday(), [sel, setSel] = useState(wd);
  const [video, setVideo] = useState<PlanItem | null>(null);
  if (me.isPending || (cid && (plans.isPending || logs.isPending))) return <div aria-busy="true"><div className="sk" style={{ height: 30, width: 200, marginBottom: 22 }} /><div className="sk" style={{ height: 64, marginBottom: 18 }} /><div className="sk" style={{ height: 320 }} /></div>;
  if (me.isError || plans.isError || logs.isError) return <div className="card"><p role="alert" className="empty-note">No pudimos cargar tu plan. Revisa tu conexión e inténtalo de nuevo.</p><button className="mini-btn primary" style={{ marginTop: 12 }} onClick={() => { me.refetch(); plans.refetch(); logs.refetch(); }}>Reintentar</button></div>;
  const features = me.data?.features ?? [];
  const plan = plans.data?.find((p) => p.status === "active");
  const byDay = new Map<number, PlanDay>((plan?.days ?? []).map((d) => [d.weekday, d]));
  const trainDays = plan?.days.length ?? 0;
  const todayDay = byDay.get(wd);
  const done = new Set((logs.data ?? []).filter((l) => l.completed).map((l) => l.date));
  const sub = !plan ? "Después de tu primera llamada, Yeff arma tu plan para ti." : `${trainDays} ${trainDays === 1 ? "día" : "días"} de entrenamiento por semana. ${todayDay ? `Hoy toca ${todayDay.name.toLowerCase()}.` : "Hoy es día de descanso."}`;
  return (
    <>
      <div className="topbar">
        <div className="greeting"><h1>Tu plan</h1>{!plan && <p className="greeting-sub">{sub}</p>}</div>
      </div>
      <div className="mode-toggle" role="tablist" aria-label="Tipo de plan">
        <button role="tab" aria-selected={mode === "training"} className={`mode-btn${mode === "training" ? " active" : ""}`} onClick={() => setMode("training")}>Entrenamiento</button>
        <button role="tab" aria-selected={mode === "nutrition"} className={`mode-btn${mode === "nutrition" ? " active" : ""}`} onClick={() => setMode("nutrition")}>Nutrición</button>
      </div>
      {mode === "nutrition" ? (
        <FeatureGate features={features} feature="nutrition" name={name}><NutritionPanel clientId={cid} /></FeatureGate>
      ) : !features.includes("training") ? <FeatureGate features={features} feature="training" name={name}><span /></FeatureGate>
      : !plan ? <PlanWait kind="training" />
      : (
        <>
          <ProgramHero plan={plan} byDay={byDay} sel={sel} wd={wd} onSel={setSel} done={done} />
          <div className="plan-grid">
            <DayCard day={byDay.get(sel)} weekday={sel} isToday={sel === wd} onVideo={setVideo} />
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {(plan.level || plan.coachNote || plan.reviewOn) && <div className="card">
                <div className="card-tag">De tu coach</div>
                {plan.coachNote && <div className="plan-note">“{plan.coachNote}”</div>}
                {plan.reviewOn && <div className="plan-meta-row" style={{ marginTop: 10 }}><span>Próxima revisión</span><span>{relReview(plan.reviewOn)}</span></div>}
                {plan.level && <LevelBlock level={plan.level} reason={plan.levelReason} />}
              </div>}
              <WeekCard byDay={byDay} done={done} wd={wd} sel={sel} onSel={setSel} days={plan.days} />
            </div>
          </div>
        </>
      )}
      {video?.videoRef && (isBunnyRef(video.videoRef)   // 0057: vídeo de técnica subido por Yeff (no YouTube)
        ? <BunnyModal param={`exvideo=${video.videoRef}`} title={video.name} sub="Técnica del ejercicio" onClose={() => setVideo(null)} />
        : <VideoModal ytId={video.videoRef} title={video.name} sub="Técnica del ejercicio" onClose={() => setVideo(null)} />)}
    </>
  );
}
function DayCard({ day, weekday, isToday, onVideo }: { day?: PlanDay; weekday: number; isToday: boolean; onVideo: (i: PlanItem) => void }) {
  const [dv, setDv] = useState<"personal" | "yt" | null>(null), [pic, setPic] = useState<PlanItem | null>(null);
  if (!day) return (
    <div className="card card-day rest-card">
      <div className="rest-icon"><svg viewBox="0 0 20 20"><path d={REST_ICON} /></svg></div>
      <div className="rest-title">{DAY_LONG[weekday - 1]}{isToday ? " · hoy" : ""}: descanso</div>
      <div className="rest-desc">{isToday ? "No tienes rutina hoy." : `No hay rutina asignada el ${DAY_LONG[weekday - 1].toLowerCase()}.`} Aprovecha para estirar, dormir bien y llegar fresco a tu próximo entrenamiento.</div>
    </div>
  );
  return (
    <div className="card card-day">
      {/* 24-dic (pedido de Cristian): el nombre del día va dentro de la tarjeta negra del plan, debajo de la semana; aquí arriba
          queda directo el vídeo y los ejercicios. */}
      {day.hasPersonalVideo || day.videoRef ? <RoutineVideo personal={day.hasPersonalVideo} label={day.name} poster={day.hasPersonalVideo ? day.poster : ytThumb(day.videoRef)} onWarm={() => (day.hasPersonalVideo ? prefetchPlay(`day=${day.id}`) : warmYoutube())} onOpen={() => setDv(day.hasPersonalVideo ? "personal" : "yt")} /> : <RoutineVideo locked label={day.name} />}
      {dv === "personal" && <BunnyModal param={`day=${day.id}&v=${day.videoId ?? ""}`} title={day.name} sub="Vídeo de Yeff" onClose={() => setDv(null)} />}
      {pic && <ExPicViewer image={pic.image} name={pic.name} note={pic.instructions} onClose={() => setPic(null)} />}
      {dv === "yt" && day.videoRef && <VideoModal ytId={day.videoRef} title={day.name} sub="Vídeo de la rutina" onClose={() => setDv(null)} />}
      {!day.items.length ? <p className="empty-note" style={{ marginTop: 16 }}>Esta rutina todavía no tiene ejercicios.</p> : (
        <div className="exercise-list">{ssBlocks(day.items).map((b) => {
          // Biserie (0067): en el mismo marco y con letra; el descanso solo se muestra en el último (va al final de la ronda).
          const row = (i: (typeof day.items)[number], k: number, letter?: number, inner = false) => (
          // Toda la fila abre la imagen y la indicación del ejercicio (pedido de Cristian, 28-oct); el botón de vídeo sigue aparte.
          <div key={i.id} className={`ex-row${i.image || i.instructions ? " tap" : ""}`} style={{ cursor: i.image || i.instructions ? "pointer" : "default" }}
            {...(i.image || i.instructions ? { role: "button", tabIndex: 0, "aria-label": `Ver cómo se hace: ${i.name}`, onClick: () => setPic(i), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPic(i); } } } : {})}>
            <ExPic image={i.image} name={i.name} size={48} onClick={() => setPic(i)} fallback={<div className="ex-thumb" style={{ background: gradient(k) }}>{initials(i.name)}</div>} />
            {/* 22-nov: series, repeticiones, descanso y peso en una línea debajo del nombre (antes, a la derecha: con un nombre largo se
                caían hacia abajo y la fila se veía desordenada). */}
            <div className="ex-body ex-body2"><div className="ex-name">{letter !== undefined && <SsLetter k={letter} />}{i.name}</div>
              <div className="ex-chips"><span>{i.sets} × {i.reps}</span>{i.rest && !inner ? <span>{i.rest >= 60 && i.rest % 60 === 0 ? `${i.rest / 60} min` : `${i.rest} s`} desc.</span> : null}{i.weight ? <span>{i.weight} kg</span> : null}</div></div>
            {i.videoRef && <button className="ex-play" aria-label={`Ver técnica: ${i.name}`} onClick={(e) => { e.stopPropagation(); onVideo(i); }}><svg viewBox="0 0 20 20"><path d={PLAY_PATH} /></svg></button>}
          </div>);
          return b.items.length > 1 ? <SsGroup key={b.start} items={b.items}>{b.items.map((i, j) => row(i, b.start + j, j, j < b.items.length - 1))}</SsGroup> : row(b.items[0], b.start);
        })}</div>
      )}
    </div>
  );
}
// "Tu semana": cada día con su número y su nombre completo; tocar uno lo abre arriba.
function WeekCard({ byDay, done, wd, sel, onSel, days }: { byDay: Map<number, PlanDay>; done: Set<string>; wd: number; sel: number; onSel: (d: number) => void; days: PlanDay[] }) {
  const dates = weekDates();
  return (
    <div className="card">
      <div className="card-tag">Tu semana</div>
      <div className="wk-list">{DAY_SHORT.map((l, i) => { const d = byDay.get(i + 1), trained = done.has(dates[i]), n = d ? dayIndex(days, i + 1).index : 0;
        return (
          <button key={l} type="button" className={`wk-row${d ? "" : " rest"}${sel === i + 1 ? " on" : ""}`} onClick={() => { onSel(i + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label={`${DAY_LONG[i]}: ${d ? d.name : "descanso"}${trained ? ", hecho" : ""}`}>
            <span className="wk-day">{l}{i + 1 === wd && <i>hoy</i>}</span>
            {d ? <span className="wk-n">{String(n).padStart(2, "0")}</span> : <span className="wk-n rest" aria-hidden="true">·</span>}
            <span className="wk-name">{d ? d.name : "Descanso"}</span>
            {trained && <span className="wk-ok" aria-hidden="true"><svg viewBox="0 0 20 20" width="12" height="12"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>}
          </button>); })}</div>
    </div>
  );
}

// 24-dic: el día elegido, en pequeño, dentro de la tarjeta negra (cambia al tocar otro día de la semana).
function SelectedDay({ day, weekday, isToday, trained, days }: { day?: PlanDay; weekday: number; isToday: boolean; trained: boolean; days: PlanDay[] }) {
  const { index, total } = day ? dayIndex(days, weekday) : { index: 0, total: 0 };
  return (
    <div className="pgh-sel" aria-live="polite">
      <div className="pgh-sel-top">
        <span>{DAY_LONG[weekday - 1]}{index > 0 ? ` · Día ${index} de ${total}` : ""}</span>
        {isToday && <em className={trained ? "done" : ""}>{trained ? "Hecho hoy" : "Hoy"}</em>}
      </div>
      <div className="pgh-sel-name">{day ? day.name : "Descanso"}</div>
      <div className="pgh-sel-meta">{day ? dayChips(day).join(" · ") : "Recupera para tu próximo entreno"}</div>
    </div>
  );
}

// Cabecera del programa (22-dic): el nombre del programa grande, sus datos y la semana para elegir el día. En la semana solo va el
// número de cada día (el nombre completo sale abajo, en el día elegido), así nunca queda cortado.
function ProgramHero({ plan, byDay, sel, wd, onSel, done }: { plan: TrainingPlan; byDay: Map<number, PlanDay>; sel: number; wd: number; onSel: (d: number) => void; done: Set<string> }) {
  const dates = weekDates(), exercises = plan.days.reduce((a, d) => a + d.items.length, 0), minutes = plan.days.reduce((a, d) => a + (d.minutes ?? 0), 0);
  // 23-dic (pedido de Yeff): igual a la tarjeta "Plan de entrenamiento" de su panel: mismo título, mismo subtítulo y los mismos
  // cuatro datos, para que el cliente vea lo que él ve. Debajo, la semana para elegir el día.
  const since = new Date(`${plan.startsOn}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short" }), cycle = plan.cycleWeeks ?? 1;
  return (
    <section className="pgh" aria-label={`Plan de entrenamiento: ${plan.name}`}>
      <div className="pgh-eyebrow">Plan de entrenamiento</div>
      <h2 className="pgh-name">{plan.name}</h2>
      <p className="pgh-sub">Desde el {since}{cycle > 1 ? <> · <b>semana {plan.week} de {cycle}</b> en curso</> : null}</p>
      {/* 23-dic: cuadros pequeños en una sola fila, como los del panel del coach en el computador. */}
      <div className="pgh-stats">
        <div><b>{plan.days.length}</b><span>{plan.days.length === 1 ? "día" : "días"}</span></div>
        <div><b>{exercises}</b><span>ejercicios</span></div>
        <div><b>{minutes ? `${minutes}′` : "—"}</b><span>minutos</span></div>
        {cycle > 1 && <div><b>{cycle}</b><span>semanas</span></div>}
        <em className="pgh-per">por semana</em>
      </div>
      <div className="pgh-week" role="tablist" aria-label="Días de la semana">
        {DAY_SHORT.map((l, i) => { const d = byDay.get(i + 1), n = d ? dayIndex(plan.days, i + 1).index : 0, trained = done.has(dates[i]);
          return (
            <button key={l} type="button" role="tab" aria-selected={sel === i + 1} className={`pgh-day${d ? " train" : ""}${sel === i + 1 ? " on" : ""}${i + 1 === wd ? " today" : ""}${trained ? " done" : ""}`}
              onClick={() => onSel(i + 1)} aria-label={`${DAY_LONG[i]}${i + 1 === wd ? ", hoy" : ""}: ${d ? `día ${n}, ${d.name}` : "descanso"}`}>
              <span className="pgh-dl">{l}</span>
              <span className="pgh-dn">{d ? String(n).padStart(2, "0") : <svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d={REST_ICON} fill="currentColor" /></svg>}</span>
              <span className="pgh-dot" />
            </button>); })}
      </div>
      <SelectedDay day={byDay.get(sel)} weekday={sel} isToday={sel === wd} trained={done.has(dates[sel - 1])} days={plan.days} />
    </section>
  );
}

function NutritionPanel({ clientId }: { clientId: string }) {
  const { data, isPending, isError, refetch } = useClientNutrition(clientId), [day, setDay] = useState(todayWeekday());
  if (isPending) return <div className="sk" style={{ height: 220 }} />;
  if (isError) return <div className="card"><p role="alert" className="empty-note">No pudimos cargar tu plan de nutrición.</p><button className="mini-btn primary" style={{ marginTop: 12 }} onClick={() => refetch()}>Reintentar</button></div>;
  if (!data) return <PlanWait kind="nutrition" />;
  const macros = [data.kcal != null && ["Calorías", `${data.kcal} kcal`], data.protein != null && ["Proteína", `${data.protein} g`], data.carbs != null && ["Carbohidratos", `${data.carbs} g`], data.fat != null && ["Grasas", `${data.fat} g`]].filter(Boolean) as string[][];
  const todays = [...data.meals.filter((m) => m.weekday === null), ...data.meals.filter((m) => m.weekday === day)];
  const recs = (data.notes ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  return (
    <div className="plan-grid">
      <div className="card card-day">
        <div className="card-tag"><span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent)" }} />Plan nutricional</div>
        <div className="card-title">{data.name}</div>
        <div className="card-meta">{todays.length} comida{todays.length === 1 ? "" : "s"} el {DAY_LONG[day - 1].toLowerCase()} · Actualizado {new Date(data.createdAt).toLocaleDateString("es", { day: "numeric", month: "short" })}</div>
        <div className="day-selector" role="tablist" aria-label="Día" style={{ marginTop: 14 }}>{DAY_SHORT.map((l, i) => (
          <button key={l} role="tab" aria-selected={day === i + 1} className={`day-pill${day === i + 1 ? " active" : ""}`} onClick={() => setDay(i + 1)} style={{ font: "inherit" }}><div className="day-label">{l}</div><div className="day-dot" /></button>))}</div>
        <div style={{ marginTop: 8 }}>{todays.length && day === todayWeekday() ? <MealChecklist clientId={clientId} meals={todays} /> : todays.length ? <>{<p className="guide-hint">Solo puedes marcar las comidas del día de hoy.</p>}{todays.map((m, i) => (
          <div key={i} className="meal-block"><div className="meal-label"><span className="meal-dot" />{m.name}</div><div className="meal-text" style={{ whiteSpace: "pre-wrap" }}>{m.content}</div></div>))}</> : <p className="empty-note">No hay comidas cargadas para este día.</p>}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {!!macros.length && <div className="card"><div className="card-tag">Tu objetivo diario</div><div style={{ marginTop: 6 }}>{macros.map(([k, v]) => <div key={k} className="nutri-row"><b>{k}</b><span>{v}</span></div>)}</div></div>}
        {!!recs.length && <div className="card"><div className="card-tag">Recomendaciones</div><div style={{ marginTop: 4 }}>{recs.map((r, i) => <div key={i} className="ex-row-static"><span className="ex-dot" /><span style={{ fontSize: 13 }}>{r}</span></div>)}</div></div>}
      </div>
    </div>
  );
}
