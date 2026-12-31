import { Icon } from "@/components/ui/Icon";
import type { BookingReply } from "@/lib/queries";
// Lo que respondió el cliente a su sesión (0072): confirmó, no puede o todavía nada. Con palabras, no solo color.
export function ReplyTag({ reply, quiet }: { reply: BookingReply; quiet?: boolean }) {
  if (reply === "yes") return <span className="rp-tag yes"><Icon name="check" size={11} stroke={2.6} />Confirmó</span>;
  if (reply === "no") return <span className="rp-tag no"><Icon name="close" size={10} stroke={2.6} />No puede</span>;
  return quiet ? null : <span className="rp-tag">Sin confirmar</span>;
}
