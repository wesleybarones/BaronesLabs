import { describe, expect, it, vi } from "vitest";
import { removeStoredImages } from "./remove-images";

function fakeStorage(result: { data: { name: string }[] | null; error: { message: string } | null }) {
  const remove = vi.fn().mockResolvedValue(result);
  return { client: { storage: { from: () => ({ remove }) } }, remove };
}

describe("removeStoredImages", () => {
  it("ignora caminhos públicos e URLs, sem chamar o bucket", async () => {
    const { client, remove } = fakeStorage({ data: [], error: null });
    expect(await removeStoredImages(client, ["/seed/a.webp", "https://x/y.png", ""])).toBe(true);
    expect(remove).not.toHaveBeenCalled();
  });

  it("devolve true quando o bucket confirma todas as remoções", async () => {
    const { client, remove } = fakeStorage({ data: [{ name: "p/a.webp" }], error: null });
    expect(await removeStoredImages(client, ["p/a.webp"])).toBe(true);
    expect(remove).toHaveBeenCalledWith(["p/a.webp"]);
  });

  it("devolve false e registra no log quando o bucket apaga menos do que o pedido", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { client } = fakeStorage({ data: [], error: null });
    expect(await removeStoredImages(client, ["p/a.webp"])).toBe(false);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it("devolve false quando o bucket dá erro", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { client } = fakeStorage({ data: null, error: { message: "boom" } });
    expect(await removeStoredImages(client, ["p/a.webp"])).toBe(false);
    log.mockRestore();
  });
});
