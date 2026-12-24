import { describe, expect, it } from "vitest";
import { parseCalendarDate, type CalendarDate } from "@/lib/dates/calendar-date";
import { SAMPLE_LIFE } from "@/lib/events/sample-life";
import type { EventDates } from "@/lib/events/types";
import {
  ageAtFirst,
  countByCategory,
  daysSinceFirst,
  latestIntervals,
  pickForDay,
  sharedCalendarDates,
  type Life,
} from "./life-discoveries";

function on(text: string): CalendarDate {
  const date = parseCalendarDate(text);
  if (!date) throw new Error(`Bad test date ${text}`);
  return date;
}

const single = (text: string): EventDates => ({ kind: "single", start: on(text) });

function life(
  rows: [categoryId: "trek" | "exam", dates: EventDates][],
  birthDate: string | null = null,
): Life {
  return {
    birthDate: birthDate ? on(birthDate) : null,
    categories: [
      { id: "trek", name: "Treks", singular: "trek", icon: "mountain", color: "sage" },
      { id: "exam", name: "Exams", singular: "exam", icon: "pencil", color: "clay" },
    ],
    events: rows.map(([categoryId, dates], index) => ({
      id: `e${index}`,
      title: `Event ${index}`,
      categoryId,
      dates,
    })),
  };
}

const today = on("2026-06-01");

describe("with no events", () => {
  it("says nothing instead of inventing something", () => {
    const empty = life([], "2000-01-01");
    for (const rule of [
      countByCategory,
      sharedCalendarDates,
      latestIntervals,
      daysSinceFirst,
      ageAtFirst,
    ]) {
      expect(rule(empty, today)).toEqual([]);
    }
    expect(pickForDay([], today)).toBeNull();
  });
});

describe("countByCategory", () => {
  it("counts a long or ongoing event once and ignores the future", () => {
    const result = countByCategory(
      life([
        ["trek", { kind: "range", start: on("2025-03-15"), end: on("2025-03-25") }],
        ["exam", { kind: "ongoing", start: on("2020-01-01") }],
        ["exam", single("2021-01-01")],
        ["trek", single("2027-01-01")],
      ]),
      today,
    );
    expect(result.map((r) => [r.category.id, r.count])).toEqual([
      ["exam", 2],
      ["trek", 1],
    ]);
  });
});

describe("sharedCalendarDates", () => {
  it("finds a day that repeats in different years", () => {
    const [found, ...rest] = sharedCalendarDates(
      life([
        ["trek", single("2021-03-15")],
        ["exam", single("2023-03-15")],
        ["exam", single("2023-03-16")],
      ]),
      today,
    );
    expect(found.text).toBe(
      "You’ve logged 2 events on 15 March, across 2 different years.",
    );
    expect(found.kind).toBe("coincidence");
    expect(found.events.map((event) => event.id)).toEqual(["e0", "e1"]);
    expect(rest).toEqual([]);
  });

  it("ignores two events on one day of the same year", () => {
    expect(
      sharedCalendarDates(
        life([
          ["trek", single("2021-03-15")],
          ["exam", single("2021-03-15")],
        ]),
        today,
      ),
    ).toEqual([]);
  });
});

describe("latestIntervals", () => {
  it("measures the gap between the two latest events, whatever order they were added", () => {
    const [found] = latestIntervals(
      life([
        ["trek", single("2022-12-18")],
        ["trek", single("2018-10-06")],
        ["trek", single("2021-11-13")],
      ]),
      today,
    );
    expect(found.text).toBe(
      "Your third recorded trek came 400 days after your second.",
    );
  });

  it("needs two events and handles two on one day", () => {
    expect(latestIntervals(life([["trek", single("2022-12-18")]]), today)).toEqual([]);
    const [sameDay] = latestIntervals(
      life([
        ["exam", single("2022-12-18")],
        ["exam", single("2022-12-18")],
      ]),
      today,
    );
    expect(sameDay.text).toBe(
      "Your second recorded exam came on the same day as your first.",
    );
  });
});

describe("daysSinceFirst", () => {
  it("counts days and gets the singular right", () => {
    const [found] = daysSinceFirst(life([["trek", single("2026-05-31")]]), today);
    expect(found.text).toBe("Your first recorded trek was 1 day ago.");
  });
});

describe("ageAtFirst", () => {
  it("does not round up the day before a birthday", () => {
    const [before] = ageAtFirst(
      life([["trek", single("2020-02-10")]], "2003-02-11"),
      today,
    );
    expect(before.text).toBe("You were 16 years old at your first recorded trek.");
    const [onBirthday] = ageAtFirst(
      life([["trek", single("2020-02-11")]], "2003-02-11"),
      today,
    );
    expect(onBirthday.text).toContain("17 years old");
  });

  it("stays silent without a date of birth, or for events before it", () => {
    expect(ageAtFirst(life([["trek", single("2020-01-01")]]), today)).toEqual([]);
    expect(
      ageAtFirst(life([["trek", single("1999-01-01")]], "2003-02-11"), today),
    ).toEqual([]);
  });
});

describe("pickForDay", () => {
  it("is stable within a day and moves on the next", () => {
    const items = ["a", "b", "c"];
    expect(pickForDay(items, today)).toBe(pickForDay(items, today));
    expect(pickForDay(items, today)).not.toBe(
      pickForDay(items, on("2026-06-02")),
    );
  });
});

describe("the sample life", () => {
  it("contains the coincidence shown on Home", () => {
    expect(sharedCalendarDates(SAMPLE_LIFE, today)[0].text).toBe(
      "You’ve logged 5 events on 15 March, across 3 different years.",
    );
  });
});
