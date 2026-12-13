import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Header } from "./Header";

describe("Header", () => {
  it("shows the four navigation links", () => {
    render(<Header cartCount={3} />);
    for (const label of ["Início", "Inverno", "Verão", "Fantasias"]) {
      expect(screen.getAllByRole("link", { name: label }).length).toBeGreaterThan(0);
    }
  });

  it("shows the cart badge with the item count", () => {
    render(<Header cartCount={3} />);
    const cart = screen.getByRole("button", { name: "Carrinho, 3 itens" });
    expect(cart).toHaveTextContent("3");
  });
});
