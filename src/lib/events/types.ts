import type { CalendarDate } from "@/lib/dates/calendar-date";

/** Every event has exactly one of these three date configurations. */
export type EventDates =
  | Readonly<{ kind: "single"; start: CalendarDate }>
  | Readonly<{ kind: "range"; start: CalendarDate; end: CalendarDate }>
  | Readonly<{ kind: "ongoing"; start: CalendarDate }>;

export type CategoryColor =
  | "gold"
  | "rose"
  | "sage"
  | "lavender"
  | "clay"
  | "slate";

export type Category = Readonly<{
  id: string;
  name: string;
  /** Used inside sentences: "your first recorded trek". */
  singular: string;
  icon: string;
  color: CategoryColor;
}>;

export type LifeEvent = Readonly<{
  id: string;
  title: string;
  categoryId: string;
  dates: EventDates;
}>;
