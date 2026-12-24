import { describe, expect, it } from "vitest";
import {
  addDays,
  anniversaryIn,
  daysBetween,
  fractionOfYear,
  parseCalendarDate,
  todayOnThisDevice,
  toIsoDate,
  weekdayOf,
} from "./calendar-date";

const d = (year: number, month: number, day: number) => ({ year, month, day });

describe("parseCalendarDate", () => {
  it("reads a real date and writes it back unchanged", () => {
    expect(parseCalendarDate("2025-06-03")).toEqual(d(2025, 6, 3));
    expect(toIsoDate(d(2025, 6, 3))).toBe("2025-06-03");
  });

  it.each(["", "2025-6-3", "2025-02-30", "2025-13-01", "2023-02-29", "today"])(
    "refuses %j",
    (text) => expect(parseCalendarDate(text)).toBeNull(),
  );

  it("keeps the early years a date input reports while someone is typing", () => {
    expect(parseCalendarDate("0020-01-01")).toEqual(d(20, 1, 1));
  });
});

describe("daysBetween", () => {
  it("is 0 on the same day and 1 on the next", () => {
    expect(daysBetween(d(2025, 6, 3), d(2025, 6, 3))).toBe(0);
    expect(daysBetween(d(2025, 12, 31), d(2026, 1, 1))).toBe(1);
  });

  it("counts 29 February only in leap years", () => {
    expect(daysBetween(d(2024, 2, 28), d(2024, 3, 1))).toBe(2);
    expect(daysBetween(d(2025, 2, 28), d(2025, 3, 1))).toBe(1);
    expect(daysBetween(d(1900, 2, 28), d(1900, 3, 1))).toBe(1);
    expect(daysBetween(d(2000, 2, 28), d(2000, 3, 1))).toBe(2);
  });

  it("is undone by addDays", () => {
    expect(addDays(d(1969, 7, 20), 1000)).toEqual(d(1972, 4, 15));
    expect(daysBetween(d(1969, 7, 20), d(1972, 4, 15))).toBe(1000);
  });
});

describe("weekdayOf", () => {
  it.each([
    [d(1970, 1, 1), "Thursday"],
    [d(1969, 7, 20), "Sunday"],
    [d(2000, 1, 1), "Saturday"],
    [d(1900, 1, 1), "Monday"],
  ])("knows the weekday of %o", (date, weekday) => {
    expect(weekdayOf(date)).toBe(weekday);
  });
});

describe("anniversaryIn", () => {
  it("moves 29 February to 28 February outside leap years", () => {
    expect(anniversaryIn(d(2020, 2, 29), 2023)).toEqual(d(2023, 2, 28));
    expect(anniversaryIn(d(2020, 2, 29), 2024)).toEqual(d(2024, 2, 29));
  });
});

describe("fractionOfYear", () => {
  it("starts at 0 and stays below 1", () => {
    expect(fractionOfYear(d(2025, 1, 1))).toBe(0);
    expect(fractionOfYear(d(2025, 12, 31))).toBeCloseTo(364 / 365);
    expect(fractionOfYear(d(2024, 12, 31))).toBeCloseTo(365 / 366);
  });
});

describe("todayOnThisDevice", () => {
  it("uses the device's own calendar, even just before midnight", () => {
    expect(todayOnThisDevice(new Date(2025, 5, 3, 23, 59))).toEqual(
      d(2025, 6, 3),
    );
  });
});
