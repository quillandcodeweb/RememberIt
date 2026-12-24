import { useMemo } from "react";
import {
  daysBetween,
  fractionOfYear,
  MONTHS,
  type CalendarDate,
} from "@/lib/dates/calendar-date";
import type { CategoryColor } from "@/lib/events/types";
import { buildSpiral, polar, SPIRAL_SIZE } from "@/lib/spiral/spiral";

export type SpiralMark = Readonly<{
  id: string;
  date: CalendarDate;
  color: CategoryColor;
  isHighlighted?: boolean;
}>;

type LifeSpiralProps = {
  start: CalendarDate;
  end: CalendarDate;
  marks: readonly SpiralMark[];
  /** A day of the year to draw a line through, whatever the year. */
  ray: CalendarDate;
  /** Describes the picture for people who cannot see it. */
  label: string;
};

const CENTRE = SPIRAL_SIZE / 2;
const DRAW_SECONDS = 1.8;

/** One turn per year, today at the outer end. */
export function LifeSpiral({ start, end, marks, ray, label }: LifeSpiralProps) {
  const spiral = useMemo(() => buildSpiral(start, end), [start, end]);
  const rayFraction = fractionOfYear(ray);
  const rayEnd = polar(rayFraction, 268);
  const lastPoint = spiral.pointFor(end);
  const total = Math.max(1, daysBetween(start, end));

  return (
    <svg
      viewBox={`0 0 ${SPIRAL_SIZE} ${SPIRAL_SIZE}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full"
    >
      <circle
        cx={CENTRE}
        cy={CENTRE}
        r="268"
        fill="none"
        stroke="var(--plate-line)"
      />
      {MONTHS.map((month, index) => {
        const tickStart = polar(index / 12, 262);
        const tickEnd = polar(index / 12, 274);
        const position = polar((index + 0.5) / 12, 292);
        return (
          <g key={month}>
            <line
              x1={tickStart.x}
              y1={tickStart.y}
              x2={tickEnd.x}
              y2={tickEnd.y}
              stroke="var(--plate-soft)"
            />
            <text
              x={position.x}
              y={position.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="17"
              fill="var(--plate-soft)"
            >
              {month.slice(0, 3)}
            </text>
          </g>
        );
      })}

      <path
        key={spiral.path}
        d={spiral.path}
        pathLength={1}
        strokeDasharray={1}
        fill="none"
        stroke="var(--cat-gold)"
        strokeOpacity="0.5"
        strokeWidth="1.3"
        className="animate-draw"
      />

      <line
        x1={CENTRE}
        y1={CENTRE}
        x2={rayEnd.x}
        y2={rayEnd.y}
        stroke="var(--plate-ink)"
        strokeWidth="1.5"
        strokeDasharray="2 5"
        strokeLinecap="round"
      />

      {marks.map((mark) => {
        const { x, y } = spiral.pointFor(mark.date);
        const delay = (daysBetween(start, mark.date) / total) * DRAW_SECONDS;
        return (
          <circle
            key={mark.id}
            cx={x}
            cy={y}
            r={mark.isHighlighted ? 9 : 5.5}
            fill={`var(--cat-${mark.color})`}
            stroke={mark.isHighlighted ? "var(--plate-ink)" : "var(--plate)"}
            strokeWidth={mark.isHighlighted ? 2.5 : 1.5}
            className="animate-pop [transform-box:fill-box] [transform-origin:center]"
            style={{ animationDelay: `${delay.toFixed(2)}s` }}
          />
        );
      })}

      <circle
        cx={lastPoint.x}
        cy={lastPoint.y}
        r="6"
        fill="var(--plate)"
        stroke="var(--plate-ink)"
        strokeWidth="2.5"
      />
    </svg>
  );
}
