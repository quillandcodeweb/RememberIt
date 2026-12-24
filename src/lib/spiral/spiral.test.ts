import { describe, expect, it } from "vitest";
import { buildSpiral, OUTER_RADIUS, polar, SPIRAL_SIZE } from "./spiral";

const d = (year: number, month: number, day: number) => ({ year, month, day });
const centre = SPIRAL_SIZE / 2;

describe("buildSpiral", () => {
  it("puts 1 January at the top and keeps the outer end inside the dial", () => {
    expect(polar(0, 100)).toEqual({ x: centre, y: centre - 100 });
    const { pointFor } = buildSpiral(d(1980, 1, 1), d(2026, 1, 1));
    expect(pointFor(d(2026, 1, 1))).toEqual({ x: centre, y: centre - OUTER_RADIUS });
  });

  it("lines up the same calendar date in different years", () => {
    const { pointFor } = buildSpiral(d(2003, 2, 11), d(2026, 12, 24));
    // Same length of year, so the angle from the centre must be identical.
    const angles = [2019, 2023].map((year) => {
      const { x, y } = pointFor(d(year, 3, 15));
      return Math.atan2(y - centre, x - centre);
    });
    expect(angles[0]).toBeCloseTo(angles[1], 3);
  });

  it("copes with a life that began today", () => {
    const { path } = buildSpiral(d(2026, 1, 1), d(2026, 1, 1));
    expect(path).toMatch(/^M[\d.]+ [\d.]+$/);
  });
});
