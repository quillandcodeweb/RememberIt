/**
 * A calendar date with no clock time and no time zone, so it can never shift
 * by a day when someone travels. Months run from 1 to 12.
 */
export type CalendarDate = Readonly<{
  year: number;
  month: number;
  day: number;
}>;

const MS_PER_DAY = 86_400_000;

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

/** Days since 1 January 1970. Every calculation below goes through this. */
function toDayNumber({ year, month, day }: CalendarDate): number {
  // Date.UTC treats years 0 to 99 as 1900 to 1999, so set the year separately.
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getTime() / MS_PER_DAY;
}

function fromDayNumber(dayNumber: number): CalendarDate {
  const date = new Date(dayNumber * MS_PER_DAY);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  };
}

/** Reads "2025-06-03". Returns null for anything that is not a real date. */
export function parseCalendarDate(text: string): CalendarDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return null;

  const date = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  // 31 February would roll over into March, so check that nothing moved.
  return compareDates(fromDayNumber(toDayNumber(date)), date) === 0
    ? date
    : null;
}

/** Writes "2025-06-03", the format date inputs and the database use. */
export function toIsoDate({ year, month, day }: CalendarDate): string {
  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

/** Today on the calendar of the device running this code. */
export function todayOnThisDevice(now: Date = new Date()): CalendarDate {
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

/** Negative when `a` is earlier, positive when it is later, 0 when equal. */
export function compareDates(a: CalendarDate, b: CalendarDate): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

/** Whole days from `start` to `end`. The same day gives 0. */
export function daysBetween(start: CalendarDate, end: CalendarDate): number {
  return toDayNumber(end) - toDayNumber(start);
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  return fromDayNumber(toDayNumber(date) + days);
}

export function weekdayOf(date: CalendarDate): Weekday {
  // 1 January 1970 was a Thursday, which is index 4.
  const index = (((toDayNumber(date) + 4) % 7) + 7) % 7;
  return WEEKDAYS[index];
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** The anniversary of `date` in `year`. 29 February becomes 28 February. */
export function anniversaryIn(date: CalendarDate, year: number): CalendarDate {
  const isMissingLeapDay =
    date.month === 2 && date.day === 29 && !isLeapYear(year);
  return { year, month: date.month, day: isMissingLeapDay ? 28 : date.day };
}

/** How far through its year a date falls: 0 on 1 January, just under 1 at the end. */
export function fractionOfYear(date: CalendarDate): number {
  const dayIndex = daysBetween({ year: date.year, month: 1, day: 1 }, date);
  return dayIndex / (isLeapYear(date.year) ? 366 : 365);
}

/** "3 June 2025" */
export function formatDate(date: CalendarDate): string {
  return `${formatDayAndMonth(date)} ${date.year}`;
}

/** "3 June" */
export function formatDayAndMonth({ month, day }: CalendarDate): string {
  return `${day} ${MONTHS[month - 1]}`;
}

/** Completed years between two dates, the way people count an age. */
export function completedYears(start: CalendarDate, end: CalendarDate): number {
  const years = end.year - start.year;
  return compareDates(anniversaryIn(start, end.year), end) > 0
    ? years - 1
    : years;
}
