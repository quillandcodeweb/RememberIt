import { parseCalendarDate, type CalendarDate } from "@/lib/dates/calendar-date";
import type { Life } from "@/lib/discoveries/life-discoveries";
import type { EventDates, LifeEvent } from "./types";

/**
 * An invented life, used to show the design before accounts exist. Every page
 * that uses it must say so. Never save it to anyone's account.
 */

function on(text: string): CalendarDate {
  const date = parseCalendarDate(text);
  if (!date) throw new Error(`Sample date ${text} is not a real date`);
  return date;
}

const single = (start: string): EventDates => ({
  kind: "single",
  start: on(start),
});
const range = (start: string, end: string): EventDates => ({
  kind: "range",
  start: on(start),
  end: on(end),
});
const ongoing = (start: string): EventDates => ({
  kind: "ongoing",
  start: on(start),
});

const rows: [title: string, categoryId: string, dates: EventDates][] = [
  ["First ridge trek", "trek", single("2018-10-06")],
  ["Biology final", "exam", single("2019-02-20")],
  ["Flight to Lisbon", "flight", single("2019-03-15")],
  ["A week in Lisbon", "trip", range("2019-03-15", "2019-03-22")],
  ["Chemistry final", "exam", single("2021-02-16")],
  ["Mathematics final", "exam", single("2021-02-23")],
  ["Finished school", "milestone", single("2021-05-28")],
  ["Waterfall trek", "trek", single("2021-11-13")],
  ["Rooftop jazz night", "concert", single("2022-07-08")],
  ["Winter summit trek", "trek", single("2022-12-18")],
  ["Finished Middlemarch", "book", single("2023-01-21")],
  ["Orchestra in the park", "concert", single("2023-03-15")],
  ["Statistics exam", "exam", single("2023-05-09")],
  ["Finished The Overstory", "book", single("2023-08-05")],
  ["Flight to Tokyo", "flight", single("2024-03-15")],
  ["Tokyo and Kyoto", "trip", range("2024-03-15", "2024-03-25")],
  ["Finished Piranesi", "book", single("2024-06-16")],
  ["Tiny basement gig", "concert", single("2024-11-30")],
  ["Finished Emma", "book", single("2025-04-12")],
  ["Flight to Oslo", "flight", single("2025-10-02")],
  ["Fjords by train", "trip", range("2025-10-02", "2025-10-08")],
  ["Learning French", "hobby", ongoing("2026-01-05")],
  ["Finished Dune", "book", single("2026-02-08")],
];

export const SAMPLE_LIFE: Life = {
  birthDate: on("2003-02-11"),
  categories: [
    { id: "flight", name: "Flights", singular: "flight", icon: "plane", color: "slate" },
    { id: "trek", name: "Treks", singular: "trek", icon: "mountain", color: "sage" },
    { id: "exam", name: "Exams", singular: "exam", icon: "pencil", color: "clay" },
    { id: "book", name: "Books", singular: "book", icon: "book", color: "gold" },
    { id: "concert", name: "Concerts", singular: "concert", icon: "music", color: "lavender" },
    { id: "trip", name: "Trips", singular: "trip", icon: "map", color: "rose" },
    { id: "milestone", name: "Milestones", singular: "milestone", icon: "flag", color: "gold" },
    { id: "hobby", name: "Hobbies", singular: "hobby", icon: "sparkles", color: "rose" },
  ],
  events: rows.map(
    ([title, categoryId, dates], index): LifeEvent => ({
      id: `sample-${String(index + 1).padStart(2, "0")}`,
      title,
      categoryId,
      dates,
    }),
  ),
};
