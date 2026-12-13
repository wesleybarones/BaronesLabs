import { describe, expect, it } from "vitest";
import { imageUrl } from "./images";

describe("imageUrl", () => {
  it("keeps public paths and absolute URLs untouched", () => {
    expect(imageUrl("/seed/a.webp")).toBe("/seed/a.webp");
    expect(imageUrl("https://x.test/a.webp")).toBe("https://x.test/a.webp");
  });
  it("turns a bucket path into the public storage URL", () => {
    expect(imageUrl("products/abc.webp")).toMatch(/\/storage\/v1\/object\/public\/product-images\/products\/abc\.webp$/);
  });
});
