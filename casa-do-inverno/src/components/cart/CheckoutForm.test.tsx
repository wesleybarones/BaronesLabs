import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CartProvider } from "./CartProvider";
import { CheckoutForm } from "./CheckoutForm";

const renderForm = (priceStatus: "checking" | "ok" | "error", onRetry = vi.fn()) =>
  render(<CartProvider><CheckoutForm phone="5521978603899" priceStatus={priceStatus} onRetry={onRetry} /></CartProvider>);

describe("CheckoutForm e a conferência de preços", () => {
  it("não oferece o link do WhatsApp enquanto confere os preços", () => {
    renderForm("checking");
    expect(screen.queryByRole("link", { name: /Enviar pedido/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Conferindo preços/ })).toBeDisabled();
  });

  it("em falha, mostra o aviso e o botão de tentar de novo", () => {
    const onRetry = vi.fn();
    renderForm("error", onRetry);
    expect(screen.queryByRole("link", { name: /Enviar pedido/ })).toBeNull();
    screen.getByRole("button", { name: /Tentar de novo/ }).click();
    expect(onRetry).toHaveBeenCalled();
  });

  it("libera o link do WhatsApp quando os preços foram conferidos", () => {
    renderForm("ok");
    expect(screen.getByRole("link", { name: /Enviar pedido/ })).toHaveAttribute("href", expect.stringContaining("wa.me/5521978603899"));
  });
});
