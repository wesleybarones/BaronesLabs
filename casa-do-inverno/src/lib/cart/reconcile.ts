import { effectivePrice } from "../catalog";
import { formatBRL } from "../format";
import type { Product } from "../types";
import type { CartItem } from "./reducer";

export function reconcileCart(items: CartItem[], current: Product[]): { items: CartItem[]; notices: string[] } {
  const byId = new Map(current.map((p) => [p.id, p]));
  const notices: string[] = [];
  const next: CartItem[] = [];

  for (const item of items) {
    const p = byId.get(item.productId);
    if (!p) {
      notices.push(`${item.name} não está mais disponível`);
      continue;
    }
    if (item.size !== null) {
      const size = p.sizes.find((s) => s.label === item.size);
      if (!size || !size.available) {
        notices.push(`${p.name} (tam. ${item.size}) esgotou`);
        continue;
      }
    }
    const price = effectivePrice(p);
    if (Math.abs(price - item.unitPrice) > 0.001) {
      notices.push(`${p.name} mudou de preço: agora ${formatBRL(price).replace(/ /g, " ")}`);
    }
    next.push({ ...item, name: p.name, slug: p.slug, image: p.images[0] ?? item.image, unitPrice: price });
  }
  return { items: next, notices };
}
