"use client";
// "Tu plan de hoy" (16-dic, pedido de Cristian): lo PRIMERO de Hoy, justo debajo del saludo. Entrenamiento y Nutrición en dos
// botones grandes (como en Mi plan) con su estado a la vista ("Pierna · 2 de 6", "3 de 5 comidas"); abajo, la tarjeta interactiva
// de la pestaña elegida (la misma rutina y la misma lista de comidas de siempre). Las dos quedan montadas y la oculta solo se
// esconde: el cronómetro de descanso, el ejercicio abierto y lo escrito no se pierden al cambiar de pestaña.
// Abre en Entrenamiento si hoy toca y no está hecho; si ya está hecho o es descanso, en Nutrición (si la tiene).
// Los avisos (#rutina / #nutricion, chips de la cabecera, notificaciones) cambian a la pestaña que toca.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFocusAnchor } from "@/lib/focus";
import { localDate, useClientNutrition, useMealLogs } from "@/lib/queries";
import { todayWeekday } from "@/lib/week";
import { Icon } from "@/components/ui/Icon";

type Tab = "train" | "food";
export type TrainStatus = { kind: "locked" | "wait" | "rest" | "todo" | "done"; title: string; done: number; total: number };

function useFoodStatus(cid: string, has: boolean) {
  const n = useClientNutrition(has ? cid : ""), logs = useMealLogs(has ? cid : "", localDate()), wd = todayWeekday();
  if (!has) return { kind: "locked" as const, done: 0, total: 0 };
  if (n.isPending) return { kind: "loading" as const, done: 0, total: 0 };
  if (!n.data) return { kind: "wait" as const, done: 0, total: 0 };
  const meals = n.data.meals.filter((m) => m.weekday === null || m.weekday === wd), got = new Set(logs.data ?? []);
  const done = meals.filter((m) => !!m.id && got.has(m.id)).length;
  return { kind: meals.length && done >= meals.length ? ("done" as const) : ("todo" as const), done, total: meals.length };
}

export function TodayPlan({ cid, features, train, training, nutrition }: { cid: string; features: string[]; train: TrainStatus; training: ReactNode; nutrition: ReactNode }) {
  const food = useFoodStatus(cid, features.includes("nutrition"));
  // Hoy se dibuja primero en el servidor: los estados y la pestaña inicial se deciden después de abrir, para que el primer dibujo
  // sea igual en los dos lados (si no, React avisa que el texto no coincide y redibuja la pantalla).
  const [mounted, setMounted] = useState(false), [tab, setTab] = useState<Tab>("train"), picked = useRef(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!mounted || picked.current || food.kind === "loading") return;
    picked.current = true;
    if ((train.kind === "done" || train.kind === "rest" || train.kind === "locked") && food.kind === "todo" && !/#rutina/.test(location.hash)) setTab("food");
  }, [mounted, food.kind, train.kind]);
  useFocusAnchor("rutina", () => { picked.current = true; setTab("train"); });
  useFocusAnchor("nutricion", () => { picked.current = true; setTab("food"); });
  const trainSub = !mounted ? "\u00a0" : train.kind === "locked" ? "No incluido en tu plan" : train.kind === "wait" ? "Yeff la está armando" : train.kind === "rest" ? "Hoy descansas"
    : train.kind === "done" ? "Completada" : `${train.done} de ${train.total} ejercicios`;
  const foodSub = !mounted ? "\u00a0" : food.kind === "locked" ? "No incluida en tu plan" : food.kind === "wait" ? "Yeff la está armando" : food.kind === "loading" ? "Cargando…"
    : !food.total ? "Sin comidas hoy" : food.kind === "done" ? "Completada" : `${food.done} de ${food.total} comidas`;
  const pct = (d: number, t: number) => (t ? Math.min(100, Math.round((d / t) * 100)) : 0);
  const btn = (k: Tab, icon: "dumbbell" | "food", label: string, sub: string, done: boolean, p: number) => (
    <button type="button" role="tab" id={`tp-tab-${k}`} aria-selected={tab === k} aria-controls={`tp-panel-${k}`} className={`tdp-tab${tab === k ? " on" : ""}${mounted && done ? " done" : ""}`} onClick={() => setTab(k)}>
      <span className="tdp-ic">{mounted && done ? <Icon name="check" size={16} stroke={2.6} /> : <Icon name={icon} size={17} />}</span>
      <span className="tdp-txt"><b>{label}</b><small>{sub}</small></span>
      {mounted && !done && p > 0 && <i className="tdp-bar" aria-hidden><i style={{ width: `${p}%` }} /></i>}
    </button>);
  return (
    <section className="tdp" aria-label="Tu plan de hoy">
      <div className="tdp-head"><span className="tdp-eyebrow">Tu plan de hoy</span></div>
      <div className="tdp-tabs" role="tablist" aria-label="Tu plan de hoy">
        {btn("train", "dumbbell", "Entrenamiento", trainSub, train.kind === "done", pct(train.done, train.total))}
        {btn("food", "food", "Nutrición", foodSub, food.kind === "done", pct(food.done, food.total))}
      </div>
      <div id="tp-panel-train" role="tabpanel" aria-labelledby="tp-tab-train" hidden={tab !== "train"} className="tdp-panel">{training}</div>
      <div id="tp-panel-food" role="tabpanel" aria-labelledby="tp-tab-food" hidden={tab !== "food"} className="tdp-panel">{nutrition}</div>
    </section>
  );
}

/** Línea arriba del plan (16-dic): cuántos avisos hay más abajo, en "Para ti", y un toque para ir. Cuenta lo que esa sección
 *  muestra de verdad (cada aviso decide solo si aparece), así no hay que repetir aquí las reglas de cada uno. */
export function AvisosBar() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const box = document.querySelector("#para-ti .qrows"); if (!box) return;
    const count = () => setN(box.children.length); count();
    const mo = new MutationObserver(count); mo.observe(box, { childList: true }); return () => mo.disconnect();
  }, []);
  if (!n) return null;
  return (
    <button type="button" className="av-bar" onClick={() => document.getElementById("para-ti")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
      <span className="av-dot" aria-hidden />
      <span>{n === 1 ? "Tienes 1 aviso para ti" : `Tienes ${n} avisos para ti`}</span>
      <em>Ver <Icon name="down" size={12} /></em>
    </button>);
}
