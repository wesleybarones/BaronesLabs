import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { CART_STORAGE_KEY, CartProvider, useCart } from "./CartProvider";

function Probe() {
  const { count, add } = useCart();
  return (
    <>
      <span data-testid="count">{count}</span>
      <button onClick={() => add({ productId: "1", slug: "a", name: "A", image: "", unitPrice: 10, size: null, color: null, qty: 1 })}>add</button>
    </>
  );
}

describe("CartProvider", () => {
  beforeEach(() => localStorage.clear());

  it("hydrates the cart from localStorage", async () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{ productId: "1", slug: "a", name: "A", image: "", unitPrice: 10, size: null, color: null, qty: 2 }]));
    render(<CartProvider><Probe /></CartProvider>);
    expect(await screen.findByText("2")).toBeInTheDocument();
  });

  it("ignores invalid stored data", () => {
    localStorage.setItem(CART_STORAGE_KEY, "{not json");
    render(<CartProvider><Probe /></CartProvider>);
    expect(screen.getByTestId("count")).toHaveTextContent("0");
  });

  it("ignores stored items with the wrong shape", () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{ foo: 1 }, { productId: "1", slug: "a", name: "A", image: "", unitPrice: 10, size: null, color: null, qty: 1 }]));
    render(<CartProvider><Probe /></CartProvider>);
    expect(screen.getByTestId("count")).toHaveTextContent("1");
  });

  it("persists changes to localStorage", () => {
    render(<CartProvider><Probe /></CartProvider>);
    act(() => screen.getByText("add").click());
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY)!)).toHaveLength(1);
  });
});
