import { DAY_LONG } from "@/lib/week";
import { dayChips, type DayHead } from "./DayTitle";
import { Icon } from "@/components/ui/Icon";
import { PLAY_PATH } from "./VideoModal";
// Vídeo de la rutina: grande, con la marca. Si aún no existe se muestra con candado (mismo diseño, sin botón de reproducir).
// poster (29-oct): portada del propio vídeo, difuminada y teñida de negro con rojo, para que "se alcance a ver un poquito" (pedido de Cristian).
// onWarm: se llama al empezar a tocar (antes del clic) para ir pidiendo el enlace del vídeo y que abra más rápido.
// title (24-dic, Mi plan): el nombre del día va aquí, grande, con "Día 4 de 5 · Jueves" y sus datos; ocupa lo mismo que antes y solo
// crece si el nombre es muy largo. En Hoy no se pasa: ahí el nombre ya está en la tarjeta de arriba y no se repite.
export function RoutineVideo({ locked, personal, title, onOpen, poster, onWarm }: { locked?: boolean; personal?: boolean; title?: DayHead; onOpen?: () => void; poster?: string | null; onWarm?: () => void }) {
  const tag = <span className="rv-tag">{locked ? <><Icon name="lock" size={11} stroke={2} /> {title ? "Vídeo pronto" : "Disponible pronto"}</> : personal ? <><Icon name="check" size={11} stroke={2.4} /> Vídeo de Yeff</> : "Vídeo de la rutina"}</span>;
  const pic = poster && !locked && <span className="vposter" aria-hidden style={{ backgroundImage: `url("${poster}")` }} />;
  const center = <span className="rv-center" aria-hidden="true">{locked ? <Icon name="lock" size={title ? 17 : 20} stroke={1.7} /> : <svg viewBox="0 0 20 20"><path d={PLAY_PATH} /></svg>}</span>;
  const press = { onClick: onOpen, onPointerDown: onWarm, onMouseEnter: onWarm, onFocus: onWarm };
  if (title) { const { day, index, total, isToday, done } = title;
    return (
      <section className={`rv rv-day${locked ? " locked" : ""}${poster && !locked ? " has-poster" : ""}`} aria-label={`${DAY_LONG[day.weekday - 1]}: ${day.name}`}>
        {pic}<span className="rvd-n" aria-hidden="true">{String(index).padStart(2, "0")}</span>
        <div className="rvd-top">{tag}{isToday && <span className={`dtl-live${done ? " done" : ""}`}><i />{done ? "Hecho hoy" : "Hoy"}</span>}</div>
        <div className="rvd-main">
          <div className="dtl-eyebrow">Día {index} de {total} · {DAY_LONG[day.weekday - 1]}</div>
          <h2 className={`rvd-name${day.name.length > 34 ? " xl" : day.name.length > 18 ? " long" : ""}`}>{day.name}</h2>
          <div className="rvd-foot"><span className="rvd-meta">{dayChips(day).join(" · ")}</span>{center}</div>
        </div>
        {!locked && <button type="button" className="rvd-hit" aria-label="Ver vídeo de la rutina" {...press} />}
      </section>);
  }
  const inner = <>{pic}{tag}{center}<span className="rv-label"><small>{locked ? "Tu coach lo sube antes de tu sesión" : "Toca para ver"}</small></span></>;
  return locked ? <div className="rv locked" role="img" aria-label="Vídeo de la rutina, aún no disponible">{inner}</div>
    : <button type="button" className={`rv${poster ? " has-poster" : ""}`} aria-label="Ver vídeo de la rutina" {...press}>{inner}</button>;
}
