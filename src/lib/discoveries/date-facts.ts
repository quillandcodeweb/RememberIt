import {
  addDays,
  anniversaryIn,
  compareDates,
  daysBetween,
  formatDate,
  weekdayOf,
  type CalendarDate,
} from "@/lib/dates/calendar-date";

export type DateFact = Readonly<{
  key: "weekday" | "days-since" | "next-thousand" | "same-weekday" | "friday-13";
  /** The short result, shown large. */
  figure: string;
  /** Completes the figure as a sentence. */
  sentence: string;
  /** How the result was reached, so that anyone can check it. */
  how: string;
}>;

const numberFormat = new Intl.NumberFormat("en-GB");

function count(amount: number, singular: string, plural: string): string {
  return amount === 1 ? singular : plural;
}

function weekdayFact(date: CalendarDate): DateFact {
  const weekday = weekdayOf(date);
  return {
    key: "weekday",
    figure: weekday,
    sentence: `is the day of the week ${formatDate(date)} fell on.`,
    how: "Counted in sevens from 1 January 1970, which was a Thursday.",
  };
}

function daysSinceFact(date: CalendarDate, today: CalendarDate): DateFact {
  const days = daysBetween(date, today);
  return {
    key: "days-since",
    figure: numberFormat.format(days),
    sentence:
      days === 0
        ? "days have passed. This one is today."
        : `${count(days, "day has", "days have")} passed since then.`,
    how: `Every day after ${formatDate(date)}, up to and including ${formatDate(today)}. Leap days are counted.`,
  };
}

function nextThousandFact(date: CalendarDate, today: CalendarDate): DateFact {
  const days = daysBetween(date, today);
  const isToday = days > 0 && days % 1000 === 0;
  const target = isToday ? days : (Math.floor(days / 1000) + 1) * 1000;
  const targetDate = addDays(date, target);

  return {
    key: "next-thousand",
    figure: `Day ${numberFormat.format(target)}`,
    sentence: isToday
      ? "is today. Celebrate accordingly."
      : `arrives on ${weekdayOf(targetDate)}, ${formatDate(targetDate)}.`,
    how: `${formatDate(date)} plus ${numberFormat.format(target)} days. We look for the next multiple of 1,000.`,
  };
}

function sameWeekdayFact(date: CalendarDate, today: CalendarDate): DateFact {
  const weekday = weekdayOf(date);
  const years: number[] = [];
  for (let year = date.year + 1; year <= today.year; year++) {
    const anniversary = anniversaryIn(date, year);
    if (compareDates(anniversary, today) > 0) break;
    if (weekdayOf(anniversary) === weekday) years.push(year);
  }

  return {
    key: "same-weekday",
    figure: numberFormat.format(years.length),
    sentence: `${count(years.length, "anniversary has", "anniversaries have")} landed on a ${weekday} again.`,
    how:
      years.length === 0
        ? `We checked every anniversary so far. None was a ${weekday}.`
        : `We checked every anniversary so far. The ${weekday} ${count(years.length, "year was", "years were")} ${years.join(", ")}.`,
  };
}

function fridayThe13thFact(date: CalendarDate, today: CalendarDate): DateFact {
  let total = 0;
  for (let year = date.year; year <= today.year; year++) {
    for (let month = 1; month <= 12; month++) {
      const thirteenth = { year, month, day: 13 };
      if (
        compareDates(thirteenth, date) > 0 &&
        compareDates(thirteenth, today) <= 0 &&
        weekdayOf(thirteenth) === "Friday"
      ) {
        total++;
      }
    }
  }

  return {
    key: "friday-13",
    figure: numberFormat.format(total),
    sentence: `${count(total, "Friday the 13th has", "Friday the 13ths have")} been survived since.`,
    how: `We checked the 13th of every month after ${formatDate(date)}, up to and including today.`,
  };
}

/** Everything a single exact date can tell us. `date` must not be after `today`. */
export function factsForDate(
  date: CalendarDate,
  today: CalendarDate,
): DateFact[] {
  if (compareDates(date, today) > 0) {
    throw new RangeError("factsForDate needs a date that has already happened");
  }
  return [
    daysSinceFact(date, today),
    weekdayFact(date),
    nextThousandFact(date, today),
    sameWeekdayFact(date, today),
    fridayThe13thFact(date, today),
  ];
}
