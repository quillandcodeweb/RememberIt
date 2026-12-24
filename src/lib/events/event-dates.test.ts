import { describe, expect, it } from "vitest";
import { completedYears } from "@/lib/dates/calendar-date";
import { describeDates, durationInDays } from "./event-dates";

const d = (year: number, month: number, day: number) => ({ year, month, day });
const today = d(2026, 3, 1);

describe("durationInDays", () => {
  it("counts both ends of a range, across a leap day and a year boundary", () => {
    expect(
      durationInDays({ kind: "range", start: d(2025, 6, 3), end: d(2025, 6, 7) }, today),
    ).toBe(5);
    expect(
      durationInDays({ kind: "range", start: d(2024, 2, 28), end: d(2024, 3, 1) }, today),
    ).toBe(3);
    expect(
      durationInDays({ kind: "range", start: d(2025, 12, 31), end: d(2026, 1, 1) }, today),
    ).toBe(2);
  });

  it("runs an ongoing event up to today", () => {
    expect(durationInDays({ kind: "ongoing", start: d(2026, 2, 28) }, today)).toBe(2);
    expect(durationInDays({ kind: "single", start: d(2020, 1, 1) }, today)).toBe(1);
  });
});

describe("describeDates", () => {
  it("does not repeat a shared month or year", () => {
    expect(describeDates({ kind: "range", start: d(2025, 6, 3), end: d(2025, 6, 7) })).toBe("3 to 7 June 2025");
    expect(describeDates({ kind: "range", start: d(2025, 6, 30), end: d(2025, 7, 2) })).toBe("30 June to 2 July 2025");
    expect(describeDates({ kind: "range", start: d(2025, 12, 30), end: d(2026, 1, 2) })).toBe("30 December 2025 to 2 January 2026");
    expect(describeDates({ kind: "ongoing", start: d(2026, 1, 5) })).toBe("Since 5 January 2026");
  });
});

describe("completedYears", () => {
  it("handles a 29 February birthday", () => {
    expect(completedYears(d(2004, 2, 29), d(2025, 2, 27))).toBe(20);
    expect(completedYears(d(2004, 2, 29), d(2025, 2, 28))).toBe(21);
  });
});
