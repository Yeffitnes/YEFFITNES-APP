"use client";
import { useHabitSpecs, useHabits } from "@/lib/extras";
import { valueOf } from "@/lib/habits";
import { DayHero } from "./DayHero";
import { useSentWeeks } from "@/lib/weeksum";
import { NewWeekSummary } from "./WeekReportPage";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSignedAudio, useThread } from "@/lib/messages";
import { BunnyModal, prefetchPlay } from "@/components/ui/BunnyModal";
import { workoutEditState, type EditState } from "@/lib/queries";
import { GuideFace } from "./Guide";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/Providers";
import { useOfflineSync } from "@/lib/offline";
import { bestBefore, useRecords } from "@/lib/extras";
import { HabitsCard, OfflineBanner, RecordPop, RestTimer, primeSound, type RecordHit, type Rest } from "./WorkoutExtras";
import { ResumeAsk, TimedFocus } from "./FocusTimer";
import { WorkoutRecap, volumeOf, type RecapData } from "./WorkoutRecap";
import { markEnd, markStart, readTimer, resumePlan, saveTimer, sessionSecs, type TimerState } from "@/lib/livework";
import { durText } from "@/lib/duration";
import { localDate, useFinish, useLogs, useLogSet, useUnlogSet, useMe, useMyAnnouncements, useSwapExercise, useSwapOptions, useTrainingPlans, type PlanDay, type PlanItem, type SetLog, type SwapAlt, type SwapOptions, type WorkoutLog } from "@/lib/queries";
import { useProfile } from "@/components/Providers";
import { FeatureGate } from "@/components/FeatureGate";
import { ReportCard } from "./ReportCard";
import { TrainingGuide } from "./TrainingGuide";
import { FeaturedVideo, NutritionTodayCard, ObjectiveCard, ProgressCard, SessionCard } from "./HoySide";
import { SessionSoon } from "./SessionSoon";
import dynamic from "next/dynamic";
import { PainButton, PainNews, usePainOf } from "./Pain";
import { AvisosBar, TodayPlan, type TrainStatus } from "./TodayPlan";
import { CHECK_ICON } from "./icons";
import { VideoModal, PLAY_PATH, warmYoutube } from "./VideoModal";
import { DAY_LONG, weekDates } from "@/lib/week";
import { Icon } from "@/components/ui/Icon";
import { QuickRow } from "./QuickRow";
import { RoutineVideo } from "./RoutineVideo";
import { SsGroup, SsLetter, ssBlocks, ssLetter, ssName } from "@/components/Superset";
import { DayTitle, dayIndex } from "./DayTitle";
import { isBunnyRef, ytThumb } from "@/lib/video-poster";
import { PendingSection, PlanWait } from "./LockedPanel";
import { repRange, repTarget, setTip } from "@/lib/progression";
import { NUDGE_TXT } from "@/lib/nudges";
import { FeedbackBody, LastTimeFeedback, extras } from "./FeedbackHistory";
import { ExPic, ExPicViewer } from "@/components/ExPic";
import { ANCHORS, focusAnchor, useFocusAnchor } from "@/lib/focus";
import { feedbackUnseen, hasFeedback, useClientNutrition, useCoachCancels, useMarkFeedbackSeen, useMealLogs, useMyNudges, useMyPastNudges, useTodayReport, type NudgeKind, type TrainingPlan } from "@/lib/queries";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
// Corregir UNA vez (30-oct): después de terminar, una sola corrección y nunca si Jeff ya lo revisó.
const EDIT_NOTE: Record<EditState, string> = { open: "", once: "Puedes corregirlo una vez mientras Yeff no lo revise.", used: "Ya usaste tu corrección.", reviewed: "Yeff ya lo revisó: queda así." };
const LBL = ["L", "M", "M", "J", "V", "S", "D"];
// Estado de cada día de la semana, para pintarlo: hecho / perdido / por hacer / descanso.
// Un día pasado sin registro NO se pinta en rojo: puede ser anterior al plan o un día sin entrenar. Solo se marca lo hecho.
function dayState(date: string, weekday: number, today: string, planDays: number[], logs: WorkoutLog[], planStart: string): { cls: string; title: string } {
  if (logs.some((l) => l.date === date && l.completed)) return { cls: "done", title: "completado" };
  if (date === today) return { cls: planDays.includes(weekday) ? "" : "rest", title: planDays.includes(weekday) ? "toca hoy" : "descanso" };
  if (!planDays.includes(weekday)) return { cls: "rest", title: "descanso" };
  if (date < today) return { cls: "past", title: date < planStart ? "antes de tu plan" : "sin registro" };
  return { cls: "todo", title: "por hacer" };
}
function streak(days: number[], logs: WorkoutLog[]) {
  if (!days.length) return 0;
  const done = new Set(logs.filter((l) => l.completed).map((l) => l.date)); let n = 0;
  for (let i = 0; i < 90; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    if (!days.includes((d.getDay() + 6) % 7 + 1)) continue; // día de descanso: no corta la racha
    if (done.has(localDate(d))) n++; else if (i === 0) continue; else break;
  }
  return n;
}
export function HoyView() {
  const { profileId, name } = useProfile(), me = useMe(profileId), cid = me.data?.id ?? "", ann = useMyAnnouncements(!!me.data?.features.includes("announcements"));
  const plans = useTrainingPlans(cid), logs = useLogs(cid), qc = useQueryClient(), toast = useToast();
  // Lo guardado sin señal se envía solo al volver la señal (lib/offline.ts).
  useOfflineSync(cid, qc, (r) => {
    if (r.finished.length) { r.finished.forEach((d) => void fetch("/api/push/activity", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date: d }) }).catch(() => {})); void qc.invalidateQueries({ queryKey: ["records", cid] }); }
    if (r.dropped) toast("Algo de lo que guardaste sin señal ya no se pudo enviar (por ejemplo, Yeff ya lo había revisado).", true);
    else if (r.sent) { const k = r.kinds, what = [k.some((x) => x === "set" || x === "unset" || x === "finish") && "tu entrenamiento", k.some((x) => x === "habit" || x === "habitx") && "tus hábitos", k.includes("meal") && "tu nutrición", k.includes("report") && "tu reporte"].filter(Boolean) as string[];
      toast(`Volvió la señal: ${what.length ? what.join(", ").replace(/, ([^,]*)$/, " y $1") : "todo"} quedó enviado.`); }
    if (r.kinds.includes("report")) void qc.invalidateQueries({ queryKey: ["report", cid] });
  });
  if (me.isPending || (cid && (plans.isPending || logs.isPending))) return <div aria-busy="true"><div className="sk" style={{ height: 30, width: 200, marginBottom: 22 }} /><div className="sk" style={{ height: 80, marginBottom: 18 }} /><div className="sk" style={{ height: 260 }} /></div>;
  if ((me.isError && !me.data) || (plans.isError && !plans.data) || (logs.isError && !logs.data)) return <div className="card"><p role="alert" className="empty-note">No pudimos cargar tu día. Revisa tu conexión e inténtalo de nuevo.</p><button className="mini-btn primary" style={{ marginTop: 12 }} onClick={() => { me.refetch(); plans.refetch(); logs.refetch(); }}>Reintentar</button></div>;
  if (me.data?.status === "pending") return <PendingSection eyebrow={cap(new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }))} title={`Hola, ${name.split(" ")[0] || ""}`} panels={[
    { tag: "Hoy", title: "Tu entrenamiento del día", sub: "Rutina, series y peso de cada ejercicio, armados por Yeff para ti." },
    { tag: "Reporte", title: "Reporte diario", sub: "Un vídeo corto y un comentario para que Yeff vea cómo vas." },
    { tag: "Nutrición", title: "Tu nutrición de hoy", sub: "Tus comidas del día para marcarlas a medida que cumples." },
    { tag: "Progreso", title: "Tu progreso", sub: "Peso, medidas y fotos para ver tu cambio semana a semana." },
    { tag: "Agenda", title: "Llamada con Yeff", sub: "Reserva tu llamada para conocerse y ajustar tu plan." },
    { tag: "Vídeo", title: "Vídeo de la semana", sub: "El mensaje de Yeff para empezar la semana." },
  ]} />;
  const today = localDate(), wd = (new Date().getDay() + 6) % 7 + 1;
  const plan = plans.data?.find((p) => p.status === "active"), day = plan?.days.find((d) => d.weekday === wd);
  const logList = logs.data ?? [], logToday = logList.find((l) => l.date === today);
  const first = name.split(" ")[0] || "";
  const sub = !plan ? "Después de tu primera llamada, Yeff arma tu rutina y tu nutrición para ti." : day ? `Hoy toca ${day.name.toLowerCase()}.` : "Hoy es día de descanso. Recupérate bien.";
  const planWd = plan?.days.map((d) => d.weekday) ?? [], wk = weekDates(), n = streak(plan?.days.map((d) => d.weekday) ?? [], logList);
  // Estado del entrenamiento para el botón de "Tu plan de hoy": ejercicios con todas sus series marcadas.
  const exDone = day && logToday ? day.items.filter((i) => new Set(logToday.sets.filter((x) => x.itemId === i.id && x.setNumber <= i.sets).map((x) => x.setNumber)).size >= i.sets).length : 0;
  const train: TrainStatus = me.data && !me.data.features.includes("training") ? { kind: "locked", title: "", done: 0, total: 0 } : !plan ? { kind: "wait", title: "", done: 0, total: 0 }
    : !day ? { kind: "rest", title: "", done: 0, total: 0 } : logToday?.completed ? { kind: "done", title: day.name, done: day.items.length, total: day.items.length } : { kind: "todo", title: day.name, done: exDone, total: day.items.length };
  return (
    <>
      {/* 31-dic (pedido de Cristian): la sesión de hoy o de mañana, antes que todo. El 16-dic había quedado abajo, en "Para ti". */}
      {cid && <SessionSoon cid={cid} />}
      <DayHero cid={cid} eyebrow={cap(new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }))} first={first} sub={sub} features={me.data?.features ?? []}
        trainingToday={!!day && !!me.data?.features.includes("training")} trainingDone={!!logToday?.completed} hasPlan={!!plan && me.data?.status === "active"}>
      <div className="streak-strip">
        <div className="streak-copy"><div className="streak-num"><span>{n}</span> {n === 1 ? "día" : "días"}</div><div className="streak-label">{n ? `${n === 1 ? "" : "seguidos "}cumpliendo tu rutina.` : "Completa tu primera rutina para empezar tu racha."}</div></div>
        <div>
        <div className="week-strip">{wk.map((d, i) => { const st = dayState(d, i + 1, today, planWd, logList, plan?.startsOn ?? ""); return <div key={d} className="week-day"><div className={`week-dot ${st.cls}${d === today ? " today" : ""}`} title={`${DAY_LONG[i]} — ${st.title}`}>{st.cls === "done" ? <Icon name="check" size={13} stroke={2.6} /> : d === today ? <span className="week-letter">{LBL[i]}</span> : null}</div>{d !== today && <div className="week-day-label">{LBL[i]}</div>}</div>; })}</div>
        </div>
      </div>
      </DayHero>
      {/* 16-dic (pedido de Cristian): lo primero es el plan de hoy. Los avisos van debajo y una línea arriba dice cuántos hay. */}
      {cid && <PainNews cid={cid} />}
      <AvisosBar />
      <TodayPlan cid={cid} features={me.data?.features ?? []} train={train}
        training={me.data && !me.data.features.includes("training") ? <FeatureGate features={me.data.features} feature="training" name={name}><span /></FeatureGate>
          : !plan ? <PlanWait kind="training" />
          : !day ? <div className="card card-routine"><div className="card-tag">Hoy</div><div className="card-title">Día de descanso</div><p className="empty-note">No tienes rutina hoy. El descanso también es parte del entrenamiento.</p></div>
          : <Routine key={day.id} cid={cid} day={day} title={day.name} program={plan.name} {...dayIndex(plan.days, day.weekday)} items={day.items} log={logToday} logs={logList} today={today} guide={logList.filter((l) => l.completed).length < 2} />}
        nutrition={<NutritionTodayCard cid={cid} features={me.data?.features ?? []} name={name} />} />
      <section id="para-ti" className="av-sec" aria-label="Avisos para ti">
      <div className="av-h">Para ti</div>
      <div className="qrows">
      <WhileAway cid={cid} plan={plan} logs={logList} today={today} />
      <FromCoach cid={cid} />
      {cid && <NewWeekSummary cid={cid} />}
      <CoachNudges cid={cid} trainingDone={!!logToday?.completed} trainingToday={!!day && !!me.data?.features.includes("training")} features={me.data?.features ?? []} />
      <CoachFeedback cid={cid} logs={logList} />
      <CoachCancels cid={cid} />
      {!!ann.data?.length && <QuickRow icon="megaphone" tone="idle" title={ann.data.length === 1 ? "Anuncio de tu coach" : `${ann.data.length} anuncios de tu coach`} sub={ann.data[0].title || ann.data[0].body.slice(0, 60)}>
        {ann.data.map((a) => <div key={a.id} style={{ marginTop: 8, fontSize: 14, lineHeight: 1.55 }}>{a.pinned && <Icon name="pin" size={13} style={{ marginRight: 5 }} />}{a.title && <b>{a.title} — </b>}{a.body}</div>)}
      </QuickRow>}
      </div>
      </section>
      {me.data && (me.data.features.includes("daily_report") ? (plan ? <ReportCard clientId={cid} /> : <div style={{ marginBottom: 12 }}><PlanWait kind="report" /></div>) : <div style={{ marginBottom: 12 }}><FeatureGate features={me.data.features} feature="daily_report" name={name}><span /></FeatureGate></div>)}
      <FeaturedVideo />
      <div className="dash-grid">
        <SessionCard cid={cid} />
        <ObjectiveCard />
        {plan && me.data?.status === "active" && <HabitsCard cid={cid} />}
        <ProgressCard cid={cid} features={me.data?.features ?? []} name={name} />
      </div>
    </>
  );
}
const ShareCard = dynamic(() => import("./ShareCard").then((m) => m.ShareCard), { ssr: false });
// Ejercicio que de verdad hace hoy (0044): si lo cambió por un sustituto, nombre, imagen, técnica y vídeo del sustituto.
// El peso del plan era para el original: con el sustituto la casilla de peso queda vacía para que escriba el suyo.
const effective = (i: PlanItem, o?: SwapOptions): PlanItem & { from?: string } => {
  const s = o?.swaps[i.id]; if (!s) return i;
  const a = o?.alts[i.id]?.find((x) => x.id === s.toId);
  return { ...i, name: s.to, image: a?.image ?? null, instructions: a?.instructions ?? null, videoRef: a?.videoRef ?? null, muscle: a?.muscle ?? null, equipment: a?.equipment ?? null, weight: null, from: s.from };
};
function Routine({ cid, day, title, items: planned, log, logs, today, guide, program, index, total }: { program?: string; index: number; total: number; cid: string; day: PlanDay; title: string; items: PlanItem[]; log?: WorkoutLog; logs: WorkoutLog[]; today: string; guide: boolean }) {
  const [shareRec, setShareRec] = useState<RecordHit | null>(null);
  const painOf = usePainOf(cid), swapOpts = useSwapOptions(cid, today), items = planned.map((i) => effective(i, swapOpts.data));
  // Todos los ejercicios empiezan cerrados (pedido de Cristian, 28-oct): el cliente abre el que va a hacer.
  const [open, setOpen] = useState<string | null>(null), [editing, setEditing] = useState(false), [video, setVideo] = useState<PlanItem | null>(null), [teaser, setTeaser] = useState<"yt" | "personal" | null>(null), [pic, setPic] = useState<PlanItem | null>(null);
  const [effort, setEffort] = useState(log?.effort ?? 0), [note, setNote] = useState(log?.note ?? ""), [unfold, setUnfold] = useState(false), [just, setJust] = useState<JustSaved | null>(null);
  // Descanso y récords (30-oct, noche). El récord se compara con el mejor peso ANTES de hoy; en la misma sesión solo se celebra si lo vuelve a superar.
  const [rest, setRest] = useState<Rest | null>(null), [hit, setHit] = useState<RecordHit | null>(null), recs = useRecords(cid), cheered = useRef<Record<string, number>>({});
  // 0068: cronómetro en pantalla completa de un ejercicio por tiempo (desde qué serie arranca).
  const [focus, setFocus] = useState<{ item: PlanItem; start: number; resume?: TimerState } | null>(null), logSet = useLogSet(cid);
  // 24-dic: retomar el cronómetro si la app se cerró a mitad de una serie (lib/livework.ts), y el resumen al terminar.
  const [back, setBack] = useState<{ item: PlanItem; st: TimerState; at: number } | null>(null), [recap, setRecap] = useState(false), looked = useRef(false);
  useEffect(() => {
    if (looked.current) return; looked.current = true;
    const t = readTimer(cid); if (!t) return;
    const item = items.find((i) => i.id === t.itemId), done = log?.sets.some((s) => s.itemId === t.itemId && s.setNumber === t.st.set), plan = resumePlan(t);
    // En el descanso la serie anotada ya está guardada: ahí sí se sigue.
    if (t.date !== today || !item || item.seconds == null || log?.completed || (done && t.st.phase !== "rest") || !plan) { saveTimer(cid, null); return; }
    setOpen(item.id);
    if (plan.kind === "auto") setFocus({ item, start: plan.st.set, resume: plan.st }); else setBack({ item, st: plan.st, at: plan.at });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const inSuperset = (i: PlanItem) => (ssBlocks(items).find((b) => b.items.some((x) => x.id === i.id))?.items.length ?? 1) > 1;
  // fromFocus: la serie la guardó el cronómetro; él mismo maneja el descanso entre sus series (no se abre la barra).
  const onSetSaved = (i: PlanItem, setNumber: number, reps: number, weight: number | null, secs?: number, fromFocus = false) => {
    if (!anySet) markStart(cid, today);
    if (i.seconds == null) setJust({ itemId: i.id, setNumber, reps, weight, at: Date.now() });
    if (fromFocus && !inSuperset(i)) { setRest(null); return; }
    // Descanso SOLO entre series del mismo ejercicio (pedido de Cristian, 12-nov): si con esta serie el ejercicio queda completo, no hay
    // cronómetro hasta que empiece el siguiente. Antes contaba las series de toda la rutina y salía al terminar un ejercicio, e incluso al final.
    const mine = new Set(saved(i.id).filter((s) => s.setNumber <= i.sets).map((s) => s.setNumber)); if (setNumber <= i.sets) mine.add(setNumber);
    // Biserie (0067): tras una serie de A se abre B sin descanso; al terminar la ronda (el último del grupo) va el descanso del
    // último y se vuelve a abrir el primero que aún tenga series. Si uno tiene más series que el otro, sigue solo con ese.
    const blk = ssBlocks(items).find((b) => b.items.some((x) => x.id === i.id))?.items ?? [i];
    if (blk.length > 1) {
      const left = (x: PlanItem) => x.sets - (x.id === i.id ? mine.size : new Set(saved(x.id).filter((s) => s.setNumber <= x.sets).map((s) => s.setNumber)).size);
      const k = blk.findIndex((x) => x.id === i.id), next = blk.slice(k + 1).find((x) => left(x) > 0), again = blk.find((x) => left(x) > 0), r = blk[blk.length - 1].rest;
      if (next) { setRest(null); setOpen(next.id); }
      else {
        if (again && r && r > 0) { primeSound(); setRest({ end: Date.now() + r * 1000, total: r, label: `${ssName(blk.length)} · ronda lista`, next: `${ssLetter(blk.indexOf(again))} · ${again.name}` }); } else setRest(null);
        if (again) setOpen(again.id);
      }
    } else if (i.rest && i.rest > 0 && mine.size < i.sets) { primeSound(); setRest({ end: Date.now() + i.rest * 1000, total: i.rest, label: i.name, itemId: i.id, next: `Serie ${mine.size + 1} de ${i.sets}` }); }
    else setRest(null);
    void secs;
    const prev = bestBefore(recs.data, i.name, today);
    if (weight != null && prev != null && prev > 0 && weight > Math.max(prev, cheered.current[i.name] ?? 0)) { cheered.current[i.name] = weight; setHit({ exercise: i.name, weight, prev, at: Date.now() }); }
  };
  useFocusAnchor("rutina", () => setUnfold(true));
  const finish = useFinish(cid);
  const saved = (id: string) => log?.sets.filter((s) => s.itemId === id) ?? [];
  const doneCount = items.filter((i) => new Set(saved(i.id).filter((s) => s.setNumber <= i.sets).map((s) => s.setNumber)).size >= i.sets).length;
  const anySet = (log?.sets.length ?? 0) > 0, closed = !!log?.completed && !editing, edit = workoutEditState(log);
  // Pasa al siguiente ejercicio SOLO cuando el que está abierto tiene TODAS sus series marcadas (pedido de Cristian, 29-oct).
  // Antes bastaba con marcar la última serie: si se tocaba por error, el ejercicio se plegaba y saltaba al otro aunque faltaran series.
  const doneNow = (i: PlanItem) => new Set(saved(i.id).filter((s) => s.setNumber <= i.sets).map((s) => s.setNumber)).size >= i.sets;
  const doneKey = items.map((i) => (doneNow(i) ? "1" : "0")).join(""), prevDone = useRef<string | null>(null);
  // Si el ejercicio del descanso queda completo (p. ej. marcó las series en desorden), el descanso se va.
  useEffect(() => { const it = rest?.itemId ? items.find((x) => x.id === rest.itemId) : undefined; if (it && doneNow(it)) setRest(null); }, [doneKey]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const was = prevDone.current; prevDone.current = doneKey;
    if (was === null || !open) return;
    const k = items.findIndex((i) => i.id === open);
    if (k < 0 || doneKey[k] !== "1" || was[k] === "1") return;   // el abierto no acaba de completarse
    const next = items.find((i, j) => j > k && doneKey[j] !== "1") ?? items.find((i, j) => doneKey[j] !== "1" && j !== k);
    setOpen(next?.id ?? null);
  }, [doneKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Resumen del entrenamiento de hoy. Récord = su mejor peso de hoy supera el mejor de antes de hoy (la primera vez no cuenta).
  const recapData = (): RecapData => {
    const last = logs.find((l) => l.completed && l.dayId === day.id && l.date < today), lastVolume = volumeOf(last);
    const records = items.flatMap((i) => { const best = Math.max(0, ...saved(i.id).map((s) => s.weight ?? 0)), prev = bestBefore(recs.data, i.name, today); return prev != null && prev > 0 && best > prev ? [{ name: i.name, weight: best, prev }] : []; });
    return { sets: log?.sets.length ?? 0, done: doneCount, total: items.length, volume: volumeOf(log), lastVolume: lastVolume > 0 ? lastVolume : null, timedSecs: (log?.sets ?? []).reduce((a, s) => a + (s.seconds ?? 0), 0), duration: sessionSecs(cid, today), records };
  };
  const recapEl = recap ? <WorkoutRecap title={title} effort={log?.effort || effort || null} data={recapData()} onClose={() => setRecap(false)} /> : null;
  // Terminado: la tarjeta se pliega en un resumen (pedido de Cristian, 27-oct). Se despliega para verla o editarla.
  if (closed && !unfold) return (<>{recapEl}
    <div id="rutina" className="card card-routine fold-card">
      <button type="button" className="fold-head" aria-expanded={false} onClick={() => setUnfold(true)}>
        <span className="fold-ok"><Icon name="check" size={16} stroke={2.4} /></span>
        <span className="fold-txt"><span className="card-tag" style={{ marginBottom: 2 }}>Rutina de hoy · completada</span><b>{title}</b><small>{log?.sets.length ?? 0} series registradas{log?.effort ? ` · esfuerzo ${log.effort}/10` : ""}{(log?.edits ?? 0) > 0 ? " · corregida" : ""}</small></span>
        <span className="fold-face gd-pop" aria-hidden><GuideFace size={34} /></span>
        <Icon name="down" size={16} />
      </button>
      {log && hasFeedback(log) && !feedbackUnseen(log) && <div className="fold-coach"><div className="card-tag">Respuesta de tu coach</div><FeedbackBody log={log} /></div>}
      <div className="fold-actions"><button type="button" className="mini-btn ghost" onClick={() => setRecap(true)}>Ver resumen</button><button type="button" className="mini-btn ghost" onClick={() => setUnfold(true)}>Ver detalle</button>{edit === "once" && <button type="button" className="mini-btn ghost" onClick={() => { setUnfold(true); setEditing(true); }}>Corregir (1 vez)</button>}</div>
      <p className="fold-note">{EDIT_NOTE[edit]}</p>
    </div></>);
  return (<>{recapEl}
    <div id="rutina" className={`card card-routine${log?.completed ? " fold-open" : ""}`}>
      {log?.completed && !editing && <button type="button" className="fold-close" onClick={() => setUnfold(false)}>Plegar <Icon name="up" size={13} /></button>}
      <OfflineBanner cid={cid} />
      <RestTimer rest={rest} onChange={setRest} />
      <RecordPop hit={hit} onClose={() => setHit(null)} onShare={setShareRec} />
      {shareRec && <ShareCard onClose={() => setShareRec(null)} data={{ kind: "record", exercise: shareRec.exercise, weight: shareRec.weight, prev: shareRec.prev, date: new Date().toLocaleDateString("es-CO", { day: "numeric", month: "long" }) }} />}
      <DayTitle program={program} day={day} index={index} total={total} isToday done={!!log?.completed} />
      {!log?.completed && <LastTimeFeedback logs={logs} dayId={day.id} dayName={day.name} today={today} />}
      {day.hasPersonalVideo || day.videoRef ? <RoutineVideo personal={day.hasPersonalVideo} poster={day.hasPersonalVideo ? day.poster : ytThumb(day.videoRef)} onWarm={() => (day.hasPersonalVideo ? prefetchPlay(`day=${day.id}`) : warmYoutube())} onOpen={() => setTeaser(day.hasPersonalVideo ? "personal" : "yt")} /> : <RoutineVideo locked />}
      {teaser === "personal" && <BunnyModal param={`day=${day.id}&v=${day.videoId ?? ""}`} title={day.name} sub="Vídeo de Yeff" onClose={() => setTeaser(null)} />}
      {teaser === "yt" && day.videoRef && <VideoModal ytId={day.videoRef} title={day.name} sub="Vídeo de la rutina" onClose={() => setTeaser(null)} />}
      {guide && !closed && <TrainingGuide />}
      <div className="routine-progress-bar"><div className="routine-progress-fill" style={{ width: `${items.length ? (doneCount / items.length) * 100 : 0}%` }} /></div>
      <div className="routine-progress-row"><div className="routine-progress-count">{doneCount} / {items.length} completados</div>
        {/* 23-dic: temporizador a mano (sin salir de la app); usa el mismo panel del descanso. */}
        {!rest && <button type="button" className="rp-timer" onClick={() => { primeSound(); setRest({ end: Date.now() + 60_000, total: 60, label: "Temporizador" }); }}><Icon name="clock" size={14} />Temporizador</button>}</div>
      <div className="exercise-list">{ssBlocks(items).map((b) => {
        const row = (i: (typeof items)[number], letter?: number) => (
        <div key={i.id}>
          <div className={`ex-row${doneNow(i) ? " done" : ""}`} role="button" tabIndex={0} aria-expanded={open === i.id} onClick={() => setOpen(open === i.id ? null : i.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(open === i.id ? null : i.id); } }}>
            <div className="ex-check" dangerouslySetInnerHTML={{ __html: CHECK_ICON }} /><ExPic image={i.image} name={i.name} size={40} className="sm" onClick={() => setPic(i)} /><div className="ex-body2"><div className="ex-name">{letter !== undefined && <SsLetter k={letter} />}{i.name}{i.from && <small className="ex-swapped"><Icon name="swap" size={11} />en lugar de {i.from}</small>}{painOf(i.id) && <small className="ex-swapped ex-pain"><Icon name="pain" size={11} />Molestia avisada</small>}</div><div className="ex-meta">{saved(i.id).length}/{i.sets} · {i.sets}×{i.reps}{i.weight ? ` · ${i.weight} kg` : ""}</div></div>
          </div>
          {open === i.id && <div className="ex-panel"><SwapBar cid={cid} item={i} alts={swapOpts.data?.alts[i.id] ?? []} today={today} locked={closed} hasSets={saved(i.id).length > 0} />{i.videoRef && <button className="tech-link" onClick={() => setVideo(i)}><svg viewBox="0 0 20 20"><path d={PLAY_PATH} /></svg>Ver técnica</button>} <PainButton cid={cid} itemId={i.id} exercise={i.name} hasAlts={!closed && !saved(i.id).length && !i.from && !!swapOpts.data?.alts[i.id]?.length} />{i.seconds != null ? <TimedSets cid={cid} item={i} today={today} saved={saved(i.id)} locked={closed} single={inSuperset(i)} onFocus={(n) => { if (!anySet) markStart(cid, today); setFocus({ item: i, start: n }); }} /> : Array.from({ length: i.sets }, (_, k) => <SetRow key={`${k}-${i.name}`} hint={guide && !anySet && k === 0} cid={cid} item={i} n={k + 1} today={today} saved={saved(i.id).find((s) => s.setNumber === k + 1)} locked={closed} onSaved={(setNumber, reps, weight) => onSetSaved(i, setNumber, reps, weight)} />)}{i.seconds == null && <RepTip item={i} just={just} />}</div>}
        </div>);
        return b.items.length > 1 ? <SsGroup key={b.start} items={b.items}>{b.items.map((i, k) => row(i, k))}</SsGroup> : row(b.items[0]);
      })}</div>
      {log && hasFeedback(log) && !feedbackUnseen(log) && <div style={{ marginTop: 16, padding: 14, borderRadius: 12, background: "var(--surface)", fontSize: 13.5, lineHeight: 1.55 }}><div className="card-tag">Respuesta de tu coach</div><FeedbackBody log={log} /></div>}
      {video?.videoRef && (isBunnyRef(video.videoRef)   // 0057: vídeo de técnica subido por Yeff (no YouTube)
        ? <BunnyModal param={`exvideo=${video.videoRef}`} title={video.name} sub="Técnica del ejercicio" onClose={() => setVideo(null)} />
        : <VideoModal ytId={video.videoRef} title={video.name} sub="Técnica del ejercicio" onClose={() => setVideo(null)} />)}
      {focus && focus.item.seconds != null && <TimedFocus name={focus.item.name} image={focus.item.image} work={focus.item.seconds} rest={focus.item.rest} sets={focus.item.sets} startSet={focus.start} resume={focus.resume} onState={(s) => saveTimer(cid, s && { date: today, itemId: focus.item.id, st: s, at: Date.now() })} single={inSuperset(focus.item)} done={saved(focus.item.id).map((s) => ({ n: s.setNumber, secs: s.seconds ?? 0 }))}
        onSet={(n, secs) => { logSet.mutate({ date: today, itemId: focus.item.id, setNumber: n, reps: null, weight: null, seconds: secs }); onSetSaved(focus.item, n, 0, null, secs, true); }} onClose={() => setFocus(null)} />}
      {back && <ResumeAsk name={back.item.name} image={back.item.image} st={back.st} at={back.at} onGo={(s) => { setFocus({ item: back.item, start: s.set, resume: s }); setBack(null); }} onDrop={() => { saveTimer(cid, null); setBack(null); }} />}
      {pic && <ExPicViewer image={pic.image} name={pic.name} note={pic.instructions} onClose={() => setPic(null)} />}
      <Link href="/inicio/plan" className="tech-link" style={{ marginTop: 14, display: "inline-flex" }}>Ver rutina completa <Icon name="arrow" size={13} /></Link>
      <div style={{ marginTop: 18 }}>
        {closed ? <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}><span className="pill-done">COMPLETADO · ESFUERZO {log?.effort}/10</span>{edit === "once" && <button className="mini-btn ghost" onClick={() => setEditing(true)}>Corregir (1 vez)</button>}<span className="fold-note" style={{ padding: 0 }}>{EDIT_NOTE[edit]}</span></div> : (
          <>
            <div className="card-tag" style={{ marginBottom: 0 }}>¿Qué tan exigente fue? (1 = suave, 10 = máximo)</div>
            <div className="effort-row">{Array.from({ length: 10 }, (_, k) => <button key={k} className={`effort-btn${effort === k + 1 ? " on" : ""}`} aria-label={`Esfuerzo ${k + 1}`} onClick={() => setEffort(k + 1)}>{k + 1}</button>)}</div>
            <textarea className="set-input" style={{ height: 70, padding: 10, resize: "vertical" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Comentario para Yeff (opcional)" aria-label="Comentario para tu coach" />
            <button className="mini-btn primary" style={{ marginTop: 12, width: "100%", height: 44 }} disabled={!anySet || !effort || finish.isPending}
              onClick={() => { setRest(null); finish.mutate({ date: today, effort, note, editing }, { onSuccess: () => { if (!editing) { markEnd(cid, today); setRecap(true); } setEditing(false); setUnfold(false); } }); }}>{finish.isPending ? "Guardando…" : editing ? "Guardar corrección" : "Terminar entrenamiento"}</button>
            {editing && <p className="routine-progress-count">Es tu única corrección: después ya no se podrá cambiar.</p>}
            {!anySet && <p className="routine-progress-count">Registra al menos una serie para poder terminar.</p>}
          </>)}
      </div>
    </div></>
  );
}
// Cambiar el ejercicio por un sustituto que aprobó Jeff (0044, "la máquina está ocupada"). Solo antes de registrar series de ese
// ejercicio (así cada serie queda con un solo nombre). Jeff ve el cambio en su revisión. Si Jeff no aprobó sustitutos, no aparece.
function SwapBar({ cid, item, alts, today, locked, hasSets }: { cid: string; item: PlanItem & { from?: string }; alts: SwapAlt[]; today: string; locked: boolean; hasSets: boolean }) {
  const swap = useSwapExercise(cid), [open, setOpen] = useState(false);
  if (!alts.length || locked) return null;
  if (item.from) return (
    <div className="swap-bar on">
      <span className="swap-txt"><Icon name="swap" size={14} /><span>Hoy haces <b>{item.name}</b> en lugar de {item.from}.</span></span>
      {!hasSets && <button type="button" className="mini-btn ghost" disabled={swap.isPending} onClick={() => swap.mutate({ date: today, itemId: item.id, alt: null, from: item.from! })}>Volver a {item.from}</button>}
    </div>);
  if (hasSets) return null;   // ya empezó este ejercicio: se queda como está
  return (
    <div className="swap-bar">
      {!open ? <button type="button" className="tech-link swap-open" onClick={() => setOpen(true)}><Icon name="swap" size={13} />¿Máquina ocupada? Cambiar ejercicio</button> : <>
        <p className="swap-txt">Yeff aprobó {alts.length === 1 ? "este cambio" : "estos cambios"} para {item.name}. Él verá que lo cambiaste.</p>
        <div className="swap-list">{alts.map((a) => (
          <button key={a.id} type="button" className="swap-opt" disabled={swap.isPending} onClick={() => swap.mutate({ date: today, itemId: item.id, alt: a, from: item.name }, { onSuccess: () => setOpen(false) })}>
            <ExPic image={a.image} name={a.name} size={40} className="sm" fallback={<span className="swap-ph" aria-hidden><Icon name="dumbbell" size={17} /></span>} /><span><b>{a.name}</b><small>{[a.muscle, a.equipment].filter(Boolean).join(" · ") || "Sustituto aprobado"}</small></span><Icon name="arrow" size={13} />
          </button>))}</div>
        <button type="button" className="mini-btn ghost" onClick={() => setOpen(false)}>No cambiar</button></>}
    </div>);
}
// Rango de repeticiones (p. ej. 8-12): explica la regla y, tras la última serie guardada, aconseja subir o bajar el peso. No bloquea nada.
// Consejo del rango de repeticiones (pedido de Cristian, 28-oct): ya no es un texto fijo (en el teléfono se veía montado).
// Es un aviso corto que aparece solo un momento: al abrir el ejercicio (una vez al día) y después de guardar una serie fuera del rango.
// Desde el 29-oct también con repeticiones fijas ("10"): si hizo menos, bajar; si hizo más, subir.
type JustSaved = { itemId: string; setNumber: number; reps: number; weight: number | null; at: number };
function RepTip({ item, just }: { item: PlanItem; just: JustSaved | null }) {
  const r = repTarget(item.reps);
  // El consejo es sobre la serie que se ACABA de guardar (29-oct): antes miraba la de número más alto, y si ya estaba la serie 3,
  // guardar la 1 con menos repeticiones no mostraba nada.
  const last = just && just.itemId === item.id ? just : null;
  const noWeight = item.weight == null && (!last || last.weight == null), tip = r && last ? setTip(r, last.reps, noWeight) : null;   // sin peso: habla de repeticiones (12-nov)
  const key = tip ? `s${last!.setNumber}-${last!.reps}-${last!.at}` : "intro";
  // El aviso de entrada sale una vez al día por ejercicio; se decide una sola vez al abrir el ejercicio.
  const [intro] = useState(() => {
    if (!r) return false;
    const k = `yf-rt-${item.id}-${localDate()}`;
    try { if (localStorage.getItem(k)) return false; localStorage.setItem(k, "1"); } catch { /* sin almacenamiento: se muestra */ }
    return true;
  });
  const [shown, setShown] = useState<string | null>(intro && key === "intro" ? "intro" : null);
  useEffect(() => { if (r && key !== "intro") setShown(key); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!shown) return; const t = setTimeout(() => setShown(null), shown === "intro" ? 9000 : 7000); return () => clearTimeout(t); }, [shown]);
  if (!r || shown !== key) return null;
  const w = item.weight != null ? ` con ${item.weight} kg` : "";
  const text = tip ?? (noWeight
    ? `Haz tus ${item.sets} series de ${r.fixed ? r.min : `entre ${r.min} y ${r.max}`} repeticiones. Escribe las que hiciste de verdad: si te sobran o te faltan, Yeff te ajusta las repeticiones.`
    : r.fixed
    ? `Haz tus ${item.sets} series${w} de ${r.min} repeticiones. Si haces más, la próxima vez sube un poco el peso; si no llegas a ${r.min}, bájalo. Escribe las repeticiones que hiciste de verdad. Si tienes dudas, pregúntale a Yeff.`
    : `Haz tus ${item.sets} series${w} buscando entre ${r.min} y ${r.max} repeticiones. Si pasas de ${r.max}, la próxima vez sube un poco el peso; si no llegas a ${r.min}, bájalo. Si tienes dudas, pregúntale a Yeff.`);
  return (
    <button type="button" className={`rep-pop${tip ? " warn" : ""}`} role="status" onClick={() => setShown(null)} aria-label="Cerrar consejo">
      <Icon name={tip ? (last!.reps > r.max ? "up" : "down") : "dumbbell"} size={15} />
      <span>{text}</span>
      <i className="rep-pop-bar" style={{ animationDuration: tip ? "7s" : "9s" }} />
    </button>
  );
}
// 0068: ejercicio por tiempo. Arriba un botón grande para iniciar el cronómetro desde la primera serie que falta; cada serie se
// puede iniciar sola o marcar a mano con ✓ (guarda el tiempo del coach), y tocar ✓ otra vez la deshace.
const secTxt = durText;
// Lo que de verdad quedó guardado (24-dic): si la serie se hizo por repeticiones y después Yeff pasó el ejercicio a tiempo, se muestran
// las repeticiones; antes salía el tiempo del plan, que el cliente nunca hizo.
const doneTxt = (s: SetLog) => s.seconds != null ? secTxt(s.seconds) : s.reps != null ? `${s.reps} reps${s.weight != null ? ` × ${s.weight} kg` : ""}` : "Hecha";
// 24-dic (pedido de Cristian): un solo camino. Antes había tres (el botón grande, "Iniciar" en cada serie y el chulo a mano). Ahora la
// serie se marca sola cuando el cronómetro termina (o con "Terminar" / "Guardar y salir"); el chulo solo sirve para deshacer.
function TimedSets({ cid, item, today, saved, locked, single, onFocus }: { cid: string; item: PlanItem; today: string; saved: SetLog[]; locked: boolean; single: boolean; onFocus: (n: number) => void }) {
  const unlog = useUnlogSet(cid), work = item.seconds!;
  const has = (n: number) => saved.find((s) => s.setNumber === n);
  const next = Array.from({ length: item.sets }, (_, k) => k + 1).find((n) => !has(n)), missing = Array.from({ length: item.sets }, (_, k) => k + 1).filter((n) => !has(n)).length;
  return (
    <div className="tset">
      {next && !locked && <button type="button" className="tset-go" onClick={() => { primeSound(); onFocus(next); }}>
        <span className="tset-go-ico" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M7 4.5v11l9-5.5z" fill="currentColor" /></svg></span>
        <span className="tset-go-txt"><b>{next === 1 ? "Iniciar cronómetro" : `Seguir con la serie ${next}`}</b><small>{single ? `${secTxt(work)} · 5 s para prepararte` : `${missing} serie${missing === 1 ? "" : "s"} de ${secTxt(work)}${item.rest ? ` · ${secTxt(item.rest)} de descanso` : ""}`}</small></span>
      </button>}
      {Array.from({ length: item.sets }, (_, k) => { const n = k + 1, sv = has(n);
        return (
          <div key={n} className={`tset-row${sv ? " on" : ""}`}>
            <label>SERIE {n}</label>
            <span className="tset-time">{sv ? doneTxt(sv) : secTxt(work)}{sv && sv.seconds != null && sv.seconds < work ? <small> de {secTxt(work)}</small> : null}</span>
            {sv ? <button type="button" className="set-save on" disabled={locked || unlog.isPending} aria-label={`Deshacer serie ${n}`} onClick={() => unlog.mutate({ date: today, itemId: item.id, setNumber: n })}><Icon name="check" size={16} stroke={2.6} /></button>
              : <span className="tset-wait">{n === next && !locked ? "Sigue" : "Pendiente"}</span>}
          </div>);
      })}
      {next && !locked && <p className="tset-hint">Cada serie se marca sola cuando el cronómetro termina.</p>}
    </div>
  );
}

function SetRow({ cid, item, n, today, saved, locked, hint, onSaved }: { hint?: boolean; cid: string; item: PlanItem; n: number; today: string; saved?: SetLog; locked: boolean; onSaved?: (setNumber: number, reps: number, weight: number | null) => void }) {
  const range = repRange(item.reps), target = range ? NaN : parseInt(item.reps, 10);   // con rango, el cliente escribe lo que hizo de verdad
  // Las casillas ya traen lo planeado (editable y visible): "✓" guarda exactamente lo que se ve, nunca algo oculto.
  const log = useLogSet(cid), unlog = useUnlogSet(cid), [reps, setReps] = useState(saved?.reps != null ? String(saved.reps) : Number.isNaN(target) ? "" : String(target)), [w, setW] = useState(saved?.weight != null ? String(saved.weight) : item.weight != null ? String(item.weight) : "");
  // Un toque en ✓ basta: si no escribió nada, se guarda lo planeado (reps objetivo y peso objetivo).
  const repsVal = reps !== "" ? Number(reps) : Number.isNaN(target) ? NaN : target, wVal = w !== "" ? Number(w) : item.weight;
  const ok = repsVal >= 0 && (wVal == null || wVal >= 0) && !Number.isNaN(repsVal);
  const dirty = !!saved && ((saved.reps ?? null) !== (repsVal ?? null) || (saved.weight ?? null) !== (wVal ?? null));
  const toggle = () => { if (saved && !dirty) { if (!locked && !unlog.isPending) unlog.mutate({ date: today, itemId: item.id, setNumber: n }); return; } save(); };
  const save = () => { if (!ok || locked || log.isPending) return; log.mutate({ date: today, itemId: item.id, setNumber: n, reps: repsVal, weight: wVal ?? null }); onSaved?.(n, repsVal, wVal ?? null); };
  const onKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); save(); } };
  // Se hizo por tiempo y después Yeff pasó el ejercicio a repeticiones: se ve lo que hizo y se puede deshacer.
  if (saved && saved.reps == null && saved.seconds != null) return (
    <div className="tset-row on"><label>SERIE {n}</label><span className="tset-time">{doneTxt(saved)}</span>
      <button type="button" className="set-save on" disabled={locked || unlog.isPending} aria-label={`Deshacer serie ${n}`} onClick={() => unlog.mutate({ date: today, itemId: item.id, setNumber: n })}><Icon name="check" size={15} stroke={2.2} /></button></div>);
  return (
    <div className="set-row">
      <label>SERIE {n}</label>
      <input className="set-input" inputMode="numeric" type="number" min={0} value={reps} onChange={(e) => setReps(e.target.value)} placeholder={range ? `${range.min}–${range.max}` : Number.isNaN(target) ? "reps" : `${target} reps`} aria-label={`Repeticiones serie ${n}`} disabled={locked} onKeyDown={onKey} />
      <input className="set-input" inputMode="decimal" type="number" min={0} step={0.5} value={w} onChange={(e) => setW(e.target.value)} placeholder={item.weight ? `${item.weight} kg` : "kg"} aria-label={`Peso serie ${n} en kilos`} disabled={locked} onKeyDown={onKey} />
      <button className={`set-save${saved ? " on" : ""}${hint && !saved ? " hint" : ""}`} disabled={(!ok && !saved) || log.isPending || unlog.isPending || locked} aria-label={saved && !dirty ? `Deshacer serie ${n}` : `Guardar serie ${n}`} title={saved && !dirty ? "Toca para deshacer" : "Guardar serie"} onClick={toggle}><Icon name="check" size={15} stroke={2.2} /></button>
    </div>
  );
}

// Último mensaje de tu coach: una fila compacta que se abre. Nuevo = resaltada; ya leído = discreta.
function FromCoach({ cid }: { cid: string }) {
  const t = useThread(), last = [...(t.data ?? [])].reverse().find((m) => m.sender === "coach"), audio = useSignedAudio(last?.audioPath ?? null), weeks = useSentWeeks(cid);
  // 13-nov: tras el seen, el mensaje del resumen queda leído (see_week_summary).
  if (!last) return null;
  if (weeks.data?.some((w) => w.messageId === last.id)) return null;   // es el aviso del resumen de la semana: tiene su propia tarjeta (y luego queda en Progreso)
  const when = new Date(last.createdAt).toLocaleDateString("es", { day: "numeric", month: "short" }), fresh = !last.readAt;
  const text = last.body ?? (last.audioPath ? "Te envió un audio" : last.hasVideo || last.youtubeId ? "Te envió un vídeo" : "Te envió una foto");
  return (
    <QuickRow icon="message" tone={fresh ? "new" : "idle"} title="Mensaje de tu coach" sub={`${when} · ${text.slice(0, 48)}${text.length > 48 ? "…" : ""}`} chip={fresh ? "Nuevo" : undefined} defaultOpen={fresh}>
      {last.audioPath && (audio.data ? <audio controls preload="metadata" src={audio.data} style={{ width: "100%", height: 38, marginBottom: last.body ? 10 : 0 }} /> : <p className="qrow-quote" style={{ fontStyle: "normal" }}>Cargando audio…</p>)}
      {(last.body || !last.audioPath) && <p className="qrow-quote" style={{ fontStyle: "normal", color: "var(--text)" }}>{text}</p>}
      <Link href="/inicio/mensajes" className="mini-btn primary" style={{ textDecoration: "none", display: "inline-flex", marginTop: 12 }}>Responder</Link>
    </QuickRow>
  );
}

// Avisos rápidos de Jeff de hoy (Seguimiento → "Avisar"): visibles aquí aunque el teléfono no tenga notificaciones activas.
// Cada aviso se marca solo como hecho cuando el cliente cumple (reporte enviado, rutina terminada, comidas marcadas) y,
// cuando ya cumplió todo, la fila cambia a "Listo" y se pliega (pedido de Cristian, 28-oct).
// 2-nov: el aviso "nothing" ("Jeff te está esperando") se abría VACÍO: no mostraba el mensaje ni ningún botón. Ahora siempre se ve el
// mensaje completo y, para "nothing", un botón por cada cosa que le falta hoy (rutina si le toca, nutrición, reporte).
function CoachNudges({ cid, trainingDone, trainingToday, features }: { cid: string; trainingDone: boolean; trainingToday: boolean; features: string[] }) {
  const n = useMyNudges(cid), list = n.data ?? [], today = localDate();
  const rep = useTodayReport(cid, today, list.includes("report") || list.includes("nothing"));
  const hab = useHabits(list.includes("habits") ? cid : "", 1), specs = useHabitSpecs(list.includes("habits") ? cid : "");
  const needMeals = list.includes("meals") || list.includes("nothing"), nut = useClientNutrition(needMeals ? cid : ""), ml = useMealLogs(needMeals ? cid : "", today), wd = (new Date().getDay() + 6) % 7 + 1;
  if (!list.length) return null;
  const meals = (nut.data?.meals ?? []).filter((m) => m.weekday === null || m.weekday === wd);
  const mealsDone = meals.length > 0 && meals.every((m) => !!m.id && (ml.data ?? []).includes(m.id)), anyMeal = (ml.data ?? []).length > 0;
  const habRow = hab.data?.find((h) => h.day === today), habitsDone = !!specs.data?.length && specs.data.every((s) => valueOf(habRow, s) != null);
  const done: Record<NudgeKind, boolean> = { report: !!rep.data, train: trainingDone, meals: mealsDone, nothing: !!rep.data || trainingDone || anyMeal, habits: habitsDone };
  const DONE_TXT: Record<NudgeKind, string> = { report: "Reporte enviado", train: "Rutina hecha", meals: "Nutrición marcada", nothing: "Ya registraste algo hoy", habits: "Hábitos anotados" };
  const allDone = list.every((k) => done[k]);
  // Lo que le falta hoy, para el aviso "nothing": solo lo que su plan incluye (y la rutina solo si hoy le toca).
  const todo = ([trainingToday && !trainingDone ? "train" : null, features.includes("nutrition") && !mealsDone ? "meals" : null, features.includes("daily_report") && !rep.data ? "report" : null] as const).filter((x): x is "train" | "meals" | "report" => !!x);
  const GO_TXT = { train: "Ir a mi rutina", meals: "Marcar mi nutrición", report: "Hacer mi reporte", habits: "Anotar mis hábitos" } as const;
  return (
    <QuickRow key={allDone ? "ok" : "todo"} anchor="avisos" icon={allDone ? "check" : "bell"} tone={allDone ? "ok" : "new"}
      title={allDone ? "Listo: cumpliste lo que Yeff te pidió" : "Yeff te está esperando"}
      sub={allDone ? list.map((k) => DONE_TXT[k]).join(" · ") : NUDGE_TXT[list.find((k) => !done[k]) ?? list[0]].body}
      chip={allDone ? undefined : "Hoy"} defaultOpen={!allDone}>
      {list.map((k) => <div key={k} className={`nudge-line${done[k] ? " ok" : ""}`}>
        {done[k]
          ? <p className="nudge-done"><Icon name="check" size={14} stroke={2.4} />{DONE_TXT[k]}</p>
          : <><p>{NUDGE_TXT[k].body}</p>
              <span className="nudge-acts">{(k === "nothing" ? todo : [k]).map((x) => <button key={x} type="button" className="mini-btn primary" onClick={() => focusAnchor(ANCHORS[x])}>{GO_TXT[x]}</button>)}</span></>}
      </div>)}
    </QuickRow>
  );
}

// Respuestas de Jeff a tus entrenamientos (pedido de Cristian, 28-oct): aparecen aquí como aviso aparte, aunque sean de un día anterior
// (Jeff puede responder de madrugada o al día siguiente). No se responden: el cliente las lee o escucha y las marca como vistas.
function CoachFeedback({ cid, logs }: { cid: string; logs: WorkoutLog[] }) {
  const seen = useMarkFeedbackSeen(cid), since = localDate(new Date(Date.now() - 14 * 86_400_000)), list = logs.filter((l) => l.date >= since && feedbackUnseen(l)).slice(0, 5);   // solo las de las últimas 2 semanas
  useFocusAnchor("respuestas");
  if (!list.length) return null;
  return (
    <div id="respuestas" className="fb-list">
      {list.map((l) => {
        const day = cap(new Date(`${l.date}T12:00:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "short" }));
        return (
          <QuickRow key={l.id} icon="message" tone="new" chip="Nuevo" defaultOpen={list.length === 1}
            title={`Yeff respondió a tu entrenamiento${l.routine ? ` de ${l.routine.toLowerCase()}` : ""}`}
            sub={`${day}${extras(l)}`}>
            <FeedbackBody log={l} />
            <div className="fb-foot"><span>No se responde. Queda guardada 7 días en Mensajes y te la recuerdo la próxima vez que toque esta rutina.</span>
              <button type="button" className="mini-btn primary" disabled={seen.isPending} onClick={() => seen.mutate(l.id)}>Marcar como visto</button></div>
          </QuickRow>);
      })}
    </div>
  );
}


// Sesión cancelada por Jeff (pedido de Cristian, 29-oct): además de la notificación del teléfono (que puede no llegar), sale aquí
// con el motivo hasta que el cliente toque "Entendido" (se recuerda en ese teléfono).
const CC_KEY = "yf-cc-seen";
function CoachCancels({ cid }: { cid: string }) {
  const q = useCoachCancels(cid), [seen, setSeen] = useState<string[]>([]);
  useEffect(() => { try { setSeen(JSON.parse(localStorage.getItem(CC_KEY) ?? "[]") as string[]); } catch { /* sin almacenamiento */ } }, []);
  const list = (q.data ?? []).filter((c) => !seen.includes(c.id));
  if (!list.length) return null;
  const ok = (id: string) => { const n = [...seen, id].slice(-50); setSeen(n); try { localStorage.setItem(CC_KEY, JSON.stringify(n)); } catch { /* nada */ } };
  return <>{list.map((c) => {
    const when = `${cap(new Date(c.startsAt).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "short" }))} a las ${new Date(c.startsAt).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
    return (
      <QuickRow key={c.id} icon="calendar" tone="new" chip="Agenda" defaultOpen title="Yeff canceló tu sesión" sub={when}>
        {c.reason && <p className="fb-text">“{c.reason}”</p>}
        <div className="fb-foot"><span>El horario quedó libre. Reserva otro cuando quieras.</span>
          <span style={{ display: "flex", gap: 8 }}><button type="button" className="mini-btn ghost" onClick={() => ok(c.id)}>Entendido</button><Link href="/inicio/agenda" className="mini-btn primary" style={{ textDecoration: "none" }} onClick={() => ok(c.id)}>Reservar otro horario</Link></span></div>
      </QuickRow>);
  })}</>;
}

// "Jeff estuvo pendiente de ti" (pedido de Cristian, 2-nov; compactado el mismo día): si Jeff le mandó avisos en días en que el
// cliente no entró, al volver lo ve en UNA fila plegada, como las demás de Hoy. Al abrirla: una línea por día y lo que quedó sin
// hacer. Un solo botón ("Entendido"): la rutina, los mensajes y lo de hoy ya están más abajo en la misma pantalla.
const AWAY_KEY = "yf-away-seen";
const AWAY_SHORT: Record<NudgeKind, string> = { nothing: "te esperaba para que registraras tu día", train: "esperaba tu entrenamiento", meals: "esperaba tu nutrición", report: "esperaba tu reporte", habits: "esperaba tus hábitos" };
function WhileAway({ cid, plan, logs, today }: { cid: string; plan?: TrainingPlan; logs: WorkoutLog[]; today: string }) {
  const past = useMyPastNudges(cid), [seen, setSeen] = useState<string[] | null>(null);
  useEffect(() => { try { setSeen(JSON.parse(localStorage.getItem(AWAY_KEY) ?? "[]") as string[]); } catch { setSeen([]); } }, []);   // nunca al primer dibujo
  const list = (past.data ?? []).filter((n) => seen && !seen.includes(n.id));
  if (!seen || !list.length) return null;
  const wd = (d: string) => cap(new Date(`${d}T12:00:00`).toLocaleDateString("es", { weekday: "short", day: "numeric" }).replace(".", ""));
  const days = Array.from(new Set(list.map((n) => n.day)));
  const missed: string[] = [];   // rutinas que le tocaban desde el primer aviso hasta ayer y no terminó
  if (plan) for (let d = new Date(`${days[0]}T12:00:00`); localDate(d) < today; d.setDate(d.getDate() + 1)) {
    const ymd = localDate(d), pd = plan.days.find((x) => x.weekday === (d.getDay() + 6) % 7 + 1);
    if (pd && ymd >= plan.startsOn && !logs.some((l) => l.date === ymd && l.completed)) missed.push(wd(ymd).toLowerCase());
  }
  const ok = () => { const n = [...(seen ?? []), ...list.map((x) => x.id)].slice(-100); setSeen(n); try { localStorage.setItem(AWAY_KEY, JSON.stringify(n)); } catch { /* sin almacenamiento */ } };
  return (
    <QuickRow icon="bell" tone="new" chip={`${days.length} ${days.length === 1 ? "día" : "días"}`} title="Yeff estuvo pendiente de ti" sub={`Te escribió mientras no entrabas (${days.map((d) => wd(d).toLowerCase()).join(", ")})`}>
      <ul className="away-list">{days.map((d) => <li key={d}><b>{wd(d)}</b>{Array.from(new Set(list.filter((n) => n.day === d).map((n) => AWAY_SHORT[n.kind]))).join(" y ")}</li>)}</ul>
      <div className="fb-foot"><span>{missed.length ? `Sin hacer: ${missed.join(", ")}. Ya pasó; sigue con lo de hoy.` : "Sigue con lo de hoy."}</span>
        <button type="button" className="mini-btn ghost" onClick={ok}>Entendido</button></div>
    </QuickRow>
  );
}
