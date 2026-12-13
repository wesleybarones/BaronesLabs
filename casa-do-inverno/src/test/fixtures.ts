import type { Product } from "@/lib/types";

export const makeProduct = (o: Partial<Product> = {}): Product => ({
  id: "1", slug: "biquini", name: "Biquíni Cortininha", description: "Descrição", category: "verao", theme: null,
  audience: "adulto", price: 59.9, promo_price: null, sizes: [{ label: "P", available: true }], colors: [],
  images: ["/seed/a.webp"], image_alts: [], featured: false, visible: true,
  created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z", ...o,
});
