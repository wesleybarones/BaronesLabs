export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  unitPrice: number;
  size: string | null;
  color: string | null;
  qty: number;
};

export type CartAction =
  | { type: "add"; item: CartItem }
  | { type: "setQty"; key: string; qty: number }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "replaceAll"; items: CartItem[] };

export const MAX_QTY = 99;

export function cartKey(i: Pick<CartItem, "productId" | "size" | "color">): string {
  return `${i.productId}|${i.size ?? ""}|${i.color ?? ""}`;
}

const clamp = (n: number) => Math.min(MAX_QTY, Math.max(0, Math.floor(n)));

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      const key = cartKey(action.item);
      const existing = state.find((i) => cartKey(i) === key);
      if (!existing) return [...state, { ...action.item, qty: clamp(action.item.qty) || 1 }];
      return state.map((i) => (cartKey(i) === key ? { ...i, qty: clamp(i.qty + action.item.qty) } : i));
    }
    case "setQty": {
      const qty = clamp(action.qty);
      if (qty === 0) return state.filter((i) => cartKey(i) !== action.key);
      return state.map((i) => (cartKey(i) === action.key ? { ...i, qty } : i));
    }
    case "remove":
      return state.filter((i) => cartKey(i) !== action.key);
    case "clear":
      return [];
    case "replaceAll":
      return action.items;
  }
}

export const cartTotal = (items: CartItem[]) => items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
export const cartCount = (items: CartItem[]) => items.reduce((sum, i) => sum + i.qty, 0);
