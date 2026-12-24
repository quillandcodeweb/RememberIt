import {
  compareDates,
  completedYears,
  daysBetween,
  formatDate,
  formatDayAndMonth,
  type CalendarDate,
} from "@/lib/dates/calendar-date";
import { hasStarted } from "@/lib/events/event-dates";
import type { Category, LifeEvent } from "@/lib/events/types";

export type Discovery = Readonly<{
  key: string;
  /** A coincidence is a match that may be pure chance. */
  kind: "calculation" | "coincidence";
  text: string;
  how: string;
  /** The exact events behind the result, oldest first. */
  events: readonly LifeEvent[];
}>;

export type Life = Readonly<{
  birthDate: CalendarDate | null;
  categories: readonly Category[];
  events: readonly LifeEvent[];
}>;

const ORDINALS = [
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
];

const numberFormat = new Intl.NumberFormat("en-GB");

function ordinal(position: number): string {
  if (position <= ORDINALS.length) return ORDINALS[position - 1];
  const lastTwo = position % 100;
  const suffix =
    lastTwo >= 11 && lastTwo <= 13
      ? "th"
      : (["th", "st", "nd", "rd"][position % 10] ?? "th");
  return `${numberFormat.format(position)}${suffix}`;
}

function days(amount: number): string {
  return `${numberFormat.format(amount)} ${amount === 1 ? "day" : "days"}`;
}

/** Events that have begun, oldest first. Future events never count. */
export function pastEvents(life: Life, today: CalendarDate): LifeEvent[] {
  return life.events
    .filter((event) => hasStarted(event.dates, today))
    .sort(
      (a, b) =>
        compareDates(a.dates.start, b.dates.start) || a.id.localeCompare(b.id),
    );
}

export type CategoryCount = Readonly<{ category: Category; count: number }>;

/** Most used first. A long event still counts once. */
export function countByCategory(
  life: Life,
  today: CalendarDate,
): CategoryCount[] {
  const events = pastEvents(life, today);
  return life.categories
    .map((category) => ({
      category,
      count: events.filter((event) => event.categoryId === category.id).length,
    }))
    .filter(({ count }) => count > 0)
    .sort(
      (a, b) =>
        b.count - a.count || a.category.name.localeCompare(b.category.name),
    );
}

/** Days of the year on which events began in two or more different years. */
export function sharedCalendarDates(
  life: Life,
  today: CalendarDate,
): Discovery[] {
  const groups = new Map<string, LifeEvent[]>();
  for (const event of pastEvents(life, today)) {
    const { month, day } = event.dates.start;
    const key = `${month}-${day}`;
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }

  return [...groups.entries()]
    .map(([key, events]) => ({
      key,
      events,
      years: new Set(events.map((event) => event.dates.start.year)).size,
    }))
    .filter(({ years }) => years >= 2)
    .sort((a, b) => b.years - a.years || b.events.length - a.events.length)
    .map(({ key, events, years }) => ({
      key: `shared-date:${key}`,
      kind: "coincidence",
      text: `You’ve logged ${events.length} events on ${formatDayAndMonth(events[0].dates.start)}, across ${years} different years.`,
      how: "We grouped every event by the day and month it began, then looked for days that repeat in different years. With enough events, some matches happen by chance.",
      events,
    }));
}

function eventsByCategory(life: Life, today: CalendarDate) {
  const events = pastEvents(life, today);
  return life.categories
    .map((category) => ({
      category,
      events: events.filter((event) => event.categoryId === category.id),
    }))
    .filter((group) => group.events.length > 0);
}

/** The gap between the two latest events of each category. */
export function latestIntervals(life: Life, today: CalendarDate): Discovery[] {
  return eventsByCategory(life, today)
    .filter(({ events }) => events.length >= 2)
    .map(({ category, events }) => {
      const [previous, latest] = events.slice(-2);
      const gap = daysBetween(previous.dates.start, latest.dates.start);
      const when = gap === 0 ? "on the same day as" : `${days(gap)} after`;
      return {
        key: `interval:${category.id}:${events.length}`,
        kind: "calculation",
        text: `Your ${ordinal(events.length)} recorded ${category.singular} came ${when} your ${ordinal(events.length - 1)}.`,
        how: `We counted the days from ${formatDate(previous.dates.start)} to ${formatDate(latest.dates.start)}.`,
        events: [previous, latest],
      };
    });
}

/** How long ago each category began. */
export function daysSinceFirst(life: Life, today: CalendarDate): Discovery[] {
  return eventsByCategory(life, today).map(({ category, events: [first] }) => {
    const elapsed = daysBetween(first.dates.start, today);
    return {
      key: `since-first:${category.id}`,
      kind: "calculation",
      text:
        elapsed === 0
          ? `Your first recorded ${category.singular} is today.`
          : `Your first recorded ${category.singular} was ${days(elapsed)} ago.`,
      how: `We counted the days from ${formatDate(first.dates.start)} to today.`,
      events: [first],
    };
  });
}

/** Age at the first event of each category. Needs a date of birth. */
export function ageAtFirst(life: Life, today: CalendarDate): Discovery[] {
  const { birthDate } = life;
  if (!birthDate) return [];

  return eventsByCategory(life, today)
    .filter(({ events: [first] }) =>
      compareDates(birthDate, first.dates.start) <= 0,
    )
    .map(({ category, events: [first] }) => {
      const age = completedYears(birthDate, first.dates.start);
      const ageInDays = daysBetween(birthDate, first.dates.start);
      return {
        key: `age-at-first:${category.id}`,
        kind: "calculation",
        text: `You were ${age} ${age === 1 ? "year" : "years"} old at your first recorded ${category.singular}.`,
        how: `We counted from your date of birth to ${formatDate(first.dates.start)}. That is ${days(ageInDays)}.`,
        events: [first],
      };
    });
}

/**
 * Picks one item for a calendar day. The same day and the same list always
 * give the same answer, so refreshing the page changes nothing.
 */
export function pickForDay<T>(
  items: readonly T[],
  today: CalendarDate,
): T | null {
  if (items.length === 0) return null;
  const dayNumber = daysBetween({ year: 1900, month: 1, day: 1 }, today);
  return items[((dayNumber % items.length) + items.length) % items.length];
}
