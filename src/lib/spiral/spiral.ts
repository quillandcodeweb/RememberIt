import {
  addDays,
  daysBetween,
  fractionOfYear,
  type CalendarDate,
} from "@/lib/dates/calendar-date";

/**
 * Geometry of the life spiral. One turn is one year, 1 January points up, and
 * time runs outwards. The same calendar date therefore always sits on the same
 * line from the centre, whatever the year.
 */

export const SPIRAL_SIZE = 640;
const CENTRE = SPIRAL_SIZE / 2;
const INNER_RADIUS = 34;
export const OUTER_RADIUS = 256;
const MAX_TURN_GAP = 34;
const DAYS_PER_STEP = 4;

export type Point = Readonly<{ x: number; y: number }>;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A point at `radius`, `fraction` of a full turn clockwise from the top. */
export function polar(fraction: number, radius: number): Point {
  const angle = fraction * 2 * Math.PI;
  return {
    x: round(CENTRE + radius * Math.sin(angle)),
    y: round(CENTRE - radius * Math.cos(angle)),
  };
}

export type Spiral = Readonly<{
  path: string;
  pointFor: (date: CalendarDate) => Point;
}>;

export function buildSpiral(start: CalendarDate, end: CalendarDate): Spiral {
  const totalDays = daysBetween(start, end);
  if (totalDays < 0) throw new RangeError("A spiral cannot end before it starts");

  // Short lives would otherwise be stretched into a few enormous turns.
  const outer = Math.min(
    OUTER_RADIUS,
    INNER_RADIUS + (totalDays / 365.25) * MAX_TURN_GAP,
  );

  const pointFor = (date: CalendarDate): Point => {
    const progress =
      totalDays === 0 ? 0 : daysBetween(start, date) / totalDays;
    return polar(
      fractionOfYear(date),
      INNER_RADIUS + (outer - INNER_RADIUS) * progress,
    );
  };

  const points: Point[] = [];
  for (let day = 0; day < totalDays; day += DAYS_PER_STEP) {
    points.push(pointFor(addDays(start, day)));
  }
  points.push(pointFor(end));

  return {
    path: points
      .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
      .join(""),
    pointFor,
  };
}
