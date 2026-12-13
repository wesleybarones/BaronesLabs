import { describe, expect, it } from "vitest";
import { isSpecialHoursActive } from "./hours";

describe("isSpecialHoursActive", () => {
  it("is still active late on the end date in São Paulo time", () => {
    // 2027-01-01T01:00Z = 31/12 às 22h em São Paulo
    expect(isSpecialHoursActive("2026-12-31", new Date("2027-01-01T01:00:00Z"))).toBe(true);
  });
  it("is inactive once the end date has passed in São Paulo", () => {
    // 2027-01-01T04:00Z = 01/01 à 01h em São Paulo
    expect(isSpecialHoursActive("2026-12-31", new Date("2027-01-01T04:00:00Z"))).toBe(false);
  });
  it("has no end when the date is null", () => {
    expect(isSpecialHoursActive(null, new Date("2030-01-01T00:00:00Z"))).toBe(true);
  });
});
