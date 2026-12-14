import { formatBRL, isSingleSize } from "../format";
import { cartTotal, type CartItem } from "./reducer";

export type Checkout = { name: string; delivery: "retirada" | "moto"; address?: string; notes?: string };

const money = (n: number) => formatBRL(n).replace(/ /g, " ");

function line(i: CartItem): string {
  const details = [i.size && !isSingleSize(i.size) ? `Tam. ${i.size}` : null, i.color ? `Cor ${i.color}` : null].filter(Boolean).join(", ");
  return `• ${i.qty}x ${i.name}${details ? `: ${details}` : ""}: ${money(i.unitPrice * i.qty)}`;
}

export function buildWhatsAppMessage(items: CartItem[], c: Checkout): string {
  const out = ["Olá, Casa do Inverno! Quero fazer um pedido:", "", ...items.map(line), "", `Total dos produtos: ${money(cartTotal(items))}`];
  if (c.delivery === "moto") {
    out.push("Receber: Entrega por moto (frete a combinar)");
    out.push(`Endereço: ${c.address?.trim() ?? ""}`);
  } else {
    out.push("Receber: Retirar na barraca");
  }
  out.push(`Nome: ${c.name.trim()}`);
  if (c.notes?.trim()) out.push(`Obs.: ${c.notes.trim()}`);
  return out.join("\n");
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
