import { describe, expect, it } from "vitest";
import type { CalendarDate } from "@/lib/dates/calendar-date";
import { factsForDate, type DateFact } from "./date-facts";

const d = (year: number, month: number, day: number) => ({ year, month, day });

function fact(date: CalendarDate, today: CalendarDate, key: DateFact["key"]) {
  const found = factsForDate(date, today).find((item) => item.key === key);
  if (!found) throw new Error(`No fact called ${key}`);
  return found;
}

// Expected answers were worked out from printed calendars, not from the code.
describe("factsForDate", () => {
  it("counts the days that have passed", () => {
    expect(fact(d(2024, 1, 1), d(2025, 1, 1), "days-since").figure).toBe("366");
    expect(fact(d(2025, 1, 1), d(2025, 1, 2), "days-since").sentence).toBe(
      "day has passed since then.",
    );
    expect(fact(d(2025, 1, 1), d(2025, 1, 1), "days-since").figure).toBe("0");
  });

  it("finds the next thousandth day", () => {
    const next = fact(d(1969, 7, 20), d(1972, 4, 14), "next-thousand");
    expect(next.figure).toBe("Day 1,000");
    expect(next.sentence).toBe("arrives on Saturday, 15 April 1972.");
  });

  it("celebrates a thousandth day on the day itself, then looks ahead", () => {
    expect(
      fact(d(1969, 7, 20), d(1972, 4, 15), "next-thousand").sentence,
    ).toContain("is today");
    expect(
      fact(d(1969, 7, 20), d(1972, 4, 16), "next-thousand").figure,
    ).toBe("Day 2,000");
  });

  it("lists the anniversaries that fell on the same weekday", () => {
    // 1 January 2018 was a Monday. So was 1 January 2024.
    const result = fact(d(2018, 1, 1), d(2025, 6, 1), "same-weekday");
    expect(result.figure).toBe("1");
    expect(result.sentence).toBe("anniversary has landed on a Monday again.");
    expect(result.how).toContain("2024");
  });

  it("does not count an anniversary that has not happened yet", () => {
    expect(fact(d(2018, 1, 1), d(2023, 12, 31), "same-weekday").figure).toBe(
      "0",
    );
  });

  it("counts Friday the 13ths after the date, including today", () => {
    // 2026 has three: February, March and November.
    const newYear = d(2026, 1, 1);
    expect(fact(newYear, d(2026, 12, 31), "friday-13").figure).toBe("3");
    expect(fact(newYear, d(2026, 2, 12), "friday-13").figure).toBe("0");
    expect(fact(newYear, d(2026, 2, 13), "friday-13").figure).toBe("1");
    expect(fact(d(2026, 2, 13), d(2026, 2, 13), "friday-13").figure).toBe("0");
  });

  it("refuses a date in the future", () => {
    expect(() => factsForDate(d(2025, 1, 2), d(2025, 1, 1))).toThrow(
      RangeError,
    );
  });
});
