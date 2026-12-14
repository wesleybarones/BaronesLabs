import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CART_STORAGE_KEY, CartProvider } from "./CartProvider";
import { useReconcile } from "./useReconcile";

function Probe() {
  const { status, retry } = useReconcile(true);
  return (
    <>
      <span data-testid="status">{status}</span>
      <button onClick={retry}>retry</button>
    </>
  );
}

const item = { productId: "11111111-1111-1111-1111-111111111111", slug: "a", name: "A", image: "", unitPrice: 10, size: null, color: null, qty: 1 };

describe("useReconcile status", () => {
  beforeEach(() => localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([item])));
  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("fica 'checking' até a conferência terminar e depois 'ok'", async () => {
    let resolve!: (r: Response) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((r) => (resolve = r))));
    render(<CartProvider><Probe /></CartProvider>);
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.getByTestId("status")).toHaveTextContent("checking");
    await act(async () => resolve(new Response("[]", { status: 200 })));
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ok"));
  });

  it("vira 'error' quando a conferência falha e 'retry' tenta de novo", async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(new Response("[]", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<CartProvider><Probe /></CartProvider>);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("error"));
    act(() => screen.getByText("retry").click());
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ok"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("vira 'error' quando o servidor responde com erro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("x", { status: 500 })));
    render(<CartProvider><Probe /></CartProvider>);
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("error"));
  });
});
