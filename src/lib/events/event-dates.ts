import {
  compareDates,
  daysBetween,
  formatDate,
  formatDayAndMonth,
  type CalendarDate,
} from "@/lib/dates/calendar-date";
import type { EventDates } from "./types";

/**
 * Calendar days an event covers, counting both ends: 3 to 7 June is 5 days.
 * An ongoing event runs up to and including today.
 */
export function durationInDays(dates: EventDates, today: CalendarDate): number {
  switch (dates.kind) {
    case "single":
      return 1;
    case "range":
      return daysBetween(dates.start, dates.end) + 1;
    case "ongoing":
      return daysBetween(dates.start, today) + 1;
  }
}

export function hasStarted(dates: EventDates, today: CalendarDate): boolean {
  return compareDates(dates.start, today) <= 0;
}

/** "3 June 2025", "3 to 7 June 2025" or "Since 3 June 2025". */
export function describeDates(dates: EventDates): string {
  if (dates.kind === "single") return formatDate(dates.start);
  if (dates.kind === "ongoing") return `Since ${formatDate(dates.start)}`;

  const { start, end } = dates;
  if (start.year !== end.year) return `${formatDate(start)} to ${formatDate(end)}`;
  if (start.month !== end.month) {
    return `${formatDayAndMonth(start)} to ${formatDate(end)}`;
  }
  return `${start.day} to ${formatDate(end)}`;
}
