import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CART_STORAGE_KEY, CartProvider } from "@/components/cart/CartProvider";
import { makeProduct } from "@/test/fixtures";
import { AddToCart } from "./AddToCart";
import type { Product } from "@/lib/types";

const setup = (p: Product) => render(<CartProvider><AddToCart product={p} /></CartProvider>);
const stored = () => JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]");

describe("AddToCart", () => {
  beforeEach(() => localStorage.clear());

  it("requires choosing a size first", async () => {
    setup(makeProduct({ sizes: [{ label: "P", available: true }, { label: "M", available: true }] }));
    const add = screen.getByRole("button", { name: "Adicionar ao carrinho" });
    expect(add).toBeDisabled();
    await userEvent.click(screen.getByRole("radio", { name: "M" }));
    expect(add).toBeEnabled();
    await userEvent.click(add);
    expect(stored()[0]).toMatchObject({ size: "M", qty: 1 });
  });

  it("renders unavailable sizes disabled", () => {
    setup(makeProduct({ sizes: [{ label: "P", available: true }, { label: "M", available: false }] }));
    expect(screen.getByRole("radio", { name: "M (esgotado)" })).toBeDisabled();
  });

  it("adds directly with size null when the only size is 'Único'", async () => {
    setup(makeProduct({ sizes: [{ label: "Único", available: true }] }));
    expect(screen.queryByRole("radio", { name: "Único" })).toBeNull();
    expect(screen.getByText("Tamanho único")).toBeInTheDocument();
    const add = screen.getByRole("button", { name: "Adicionar ao carrinho" });
    expect(add).toBeEnabled();
    await userEvent.click(add);
    expect(stored()[0]).toMatchObject({ size: null, qty: 1 });
  });

  it("adds directly with size null when the product has no sizes", async () => {
    setup(makeProduct({ sizes: [] }));
    await userEvent.click(screen.getByRole("button", { name: "Adicionar ao carrinho" }));
    expect(stored()[0]).toMatchObject({ size: null });
  });

  it("requires a color when the product has colors", async () => {
    setup(makeProduct({ sizes: [], colors: ["Azul", "Verde"] }));
    const add = screen.getByRole("button", { name: "Adicionar ao carrinho" });
    expect(add).toBeDisabled();
    await userEvent.click(screen.getByRole("radio", { name: "Verde" }));
    await userEvent.click(add);
    expect(stored()[0]).toMatchObject({ color: "Verde" });
  });

  it("shows sold out and no add button when nothing is available", () => {
    setup(makeProduct({ sizes: [{ label: "P", available: false }] }));
    expect(screen.getByText("Esgotado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Adicionar ao carrinho" })).toBeNull();
  });

  it("stores the promo price as unit price", async () => {
    setup(makeProduct({ sizes: [], price: 69.9, promo_price: 59.9 }));
    await userEvent.click(screen.getByRole("button", { name: "Adicionar ao carrinho" }));
    expect(stored()[0].unitPrice).toBe(59.9);
  });
});
