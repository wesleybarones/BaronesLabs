import { describe, expect, it } from "vitest";
import { assertImageFile, IMAGE_ERRORS, targetSize } from "./compress";

describe("targetSize", () => {
  it("scales the longest side down to 1600", () => expect(targetSize(3000, 2000)).toEqual({ width: 1600, height: 1067 }));
  it("keeps small images", () => expect(targetSize(800, 600)).toEqual({ width: 800, height: 600 }));
});

describe("assertImageFile", () => {
  it("rejects files that are not images", () => {
    expect(() => assertImageFile(new File(["x"], "nota.pdf", { type: "application/pdf" }))).toThrow(IMAGE_ERRORS.unsupported);
  });
  it("accepts jpeg, png, webp and heic", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp", "image/heic"]) {
      expect(() => assertImageFile(new File(["x"], "f", { type }))).not.toThrow();
    }
  });
});
