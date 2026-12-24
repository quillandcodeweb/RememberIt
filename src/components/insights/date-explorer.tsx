"use client";

import { useMemo, useState } from "react";
import { Evidence } from "@/components/evidence";
import { LifeSpiral } from "@/components/life-spiral";
import { useToday } from "@/components/use-today";
import {
  addDays,
  compareDates,
  daysBetween,
  formatDate,
  formatDayAndMonth,
  parseCalendarDate,
  toIsoDate,
  type CalendarDate,
} from "@/lib/dates/calendar-date";
import { factsForDate } from "@/lib/discoveries/date-facts";

const EARLIEST: CalendarDate = { year: 1900, month: 1, day: 1 };
const MOON_LANDING: CalendarDate = { year: 1969, month: 7, day: 20 };

function readDate(text: string, today: CalendarDate): CalendarDate | null {
  const date = parseCalendarDate(text);
  if (!date) return null;
  const isInRange =
    compareDates(date, EARLIEST) >= 0 && compareDates(date, today) <= 0;
  return isInRange ? date : null;
}

/** Works on one date at a time, entirely in the browser. */
export function DateExplorer() {
  const today = useToday();
  const [date, setDate] = useState(MOON_LANDING);
  const [hasError, setHasError] = useState(false);
  const isExample = compareDates(date, MOON_LANDING) === 0;

  return (
    <section
      aria-labelledby="explorer-title"
      className="rounded-[2rem] bg-plate p-6 text-plate-ink sm:p-10"
    >
      <div className="grid items-center gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div>
          <h2
            id="explorer-title"
            className="font-serif text-4xl leading-[1.1] sm:text-5xl"
          >
            What can one date tell you?
          </h2>
          <p className="mt-4 max-w-prose text-plate-soft">
            Try a birthday, a first flight or the day you moved. The
            calculation happens in your browser, and the date isn&rsquo;t sent
            or saved.
          </p>

          <label htmlFor="explorer-date" className="mt-8 block font-medium">
            Pick a date
          </label>
          <input
            id="explorer-date"
            type="date"
            disabled={!today}
            min={toIsoDate(EARLIEST)}
            max={today ? toIsoDate(today) : undefined}
            aria-invalid={hasError}
            aria-describedby="explorer-help"
            onChange={(event) => {
              // Half-typed dates arrive here too, so only accept complete ones.
              const next = today && readDate(event.target.value, today);
              if (next) {
                setDate(next);
                setHasError(false);
              }
            }}
            onBlur={(event) => {
              const { value, validity } = event.target;
              const isEmpty = value === "" && !validity.badInput;
              setHasError(!isEmpty && !!today && !readDate(value, today));
            }}
            className="mt-2 h-14 w-full max-w-xs rounded-2xl border border-plate-soft bg-transparent px-4 text-lg [color-scheme:dark]"
          />
          <p id="explorer-help" role="status" className="mt-3 text-plate-soft">
            {hasError
              ? "Choose a real date between 1 January 1900 and today."
              : isExample
                ? "Showing an example: 20 July 1969, the first Moon landing."
                : `Showing ${formatDate(date)}.`}
          </p>
        </div>

        <div className="mx-auto aspect-square w-full max-w-lg">
          {today && <DateSpiral date={date} today={today} />}
        </div>
      </div>

      {today && <Facts date={date} today={today} />}
    </section>
  );
}

function DateSpiral({
  date,
  today,
}: {
  date: CalendarDate;
  today: CalendarDate;
}) {
  const marks = useMemo(() => {
    const total = Math.floor(daysBetween(date, today) / 1000);
    return Array.from({ length: total }, (_, index) => ({
      id: `${toIsoDate(date)}-${index}`,
      date: addDays(date, (index + 1) * 1000),
      color: "rose" as const,
    }));
  }, [date, today]);

  return (
    <LifeSpiral
      start={date}
      end={today}
      marks={marks}
      ray={date}
      label={`A spiral with one turn for each year from ${formatDate(date)} to today. ${marks.length} dots mark every thousandth day.`}
    />
  );
}

function Facts({ date, today }: { date: CalendarDate; today: CalendarDate }) {
  const facts = factsForDate(date, today);
  return (
    <>
      <p className="mt-6 max-w-prose text-plate-soft">
        Each turn is one year. The dotted line marks every {formatDayAndMonth(date)}
        , and each dot is another 1,000 days.
      </p>
      <ul className="mt-8 grid border-t border-plate-line sm:grid-cols-2 sm:gap-x-10">
        {facts.map((fact) => (
          <li key={fact.key} className="border-b border-plate-line pt-5 pb-2 sm:first:col-span-2">
            <p>
              <span className="block font-serif text-4xl">{fact.figure}</span>{" "}
              <span className="mt-1 block text-lg">{fact.sentence}</span>
            </p>
            <div className="mt-1 text-plate-soft">
              <Evidence>
                <p>{fact.how}</p>
              </Evidence>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
