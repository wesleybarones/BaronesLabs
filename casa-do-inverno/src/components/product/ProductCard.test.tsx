import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeProduct } from "@/test/fixtures";
import { ProductCard } from "./ProductCard";

const norm = (s: string | null) => (s ?? "").replace(/ /g, " ");

describe("ProductCard", () => {
  it("links to the product page", () => {
    render(<ProductCard product={makeProduct()} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/produto/biquini");
  });
  it("shows the old price struck through when on promo", () => {
    const { container } = render(<ProductCard product={makeProduct({ price: 69.9, promo_price: 59.9 })} />);
    expect(norm(container.querySelector("s")!.textContent)).toBe("R$ 69,90");
    expect(norm(screen.getByTestId("price").textContent)).toBe("R$ 59,90");
    expect(screen.getByText("Promoção")).toBeInTheDocument();
  });
  it("shows the sold-out badge when no size is available", () => {
    render(<ProductCard product={makeProduct({ sizes: [{ label: "P", available: false }] })} />);
    expect(screen.getByText("Esgotado")).toBeInTheDocument();
  });
});
