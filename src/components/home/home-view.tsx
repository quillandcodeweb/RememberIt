"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { AnimatedNumber } from "@/components/animated-number";
import { LifeSpiral } from "@/components/life-spiral";
import { useToday } from "@/components/use-today";
import {
  daysBetween,
  formatDayAndMonth,
  type CalendarDate,
} from "@/lib/dates/calendar-date";
import {
  ageAtFirst,
  countByCategory,
  daysSinceFirst,
  latestIntervals,
  pastEvents,
  pickForDay,
  sharedCalendarDates,
  type Discovery,
  type Life,
} from "@/lib/discoveries/life-discoveries";
import { keepNumbersTogether } from "@/lib/text";
import { describeDates, durationInDays } from "@/lib/events/event-dates";
import { CategoryIcon } from "./category-icon";
import { DiscoveryEvidence } from "./discovery-evidence";

const HOME_CATEGORY_LIMIT = 10;
const HOME_RECENT_LIMIT = 5;

export function HomeView({ life }: { life: Life }) {
  const today = useToday();
  if (!today) return <HomeSkeleton />;
  return <HomeContent life={life} today={today} />;
}

function HomeContent({ life, today }: { life: Life; today: CalendarDate }) {
  const { featured, daily, flashback, categories, recent } = useMemo(
    () => ({
      featured: sharedCalendarDates(life, today)[0] ?? null,
      daily: pickForDay(
        [...latestIntervals(life, today), ...daysSinceFirst(life, today)],
        today,
      ),
      flashback: pickForDay(ageAtFirst(life, today), today),
      categories: countByCategory(life, today).slice(0, HOME_CATEGORY_LIMIT),
      recent: pastEvents(life, today).slice(-HOME_RECENT_LIMIT).reverse(),
    }),
    [life, today],
  );
  const categoryById = new Map(
    life.categories.map((category) => [category.id, category]),
  );

  return (
    <div className="flex flex-col gap-12">
      <header className="flex animate-rise flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-lg text-ink-soft">Hello, explorer.</p>
          {life.birthDate && (
            <h1 className="mt-1 font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl">
              You&rsquo;re on day{" "}
              <AnimatedNumber value={daysBetween(life.birthDate, today)} />.
            </h1>
          )}
        </div>
        <Link
          href="/events/new"
          className="group flex h-14 w-full items-center justify-between gap-6 rounded-full border border-line bg-raised pr-5 pl-6 text-lg transition-colors hover:border-gold sm:w-auto"
        >
          What happened?
          <ArrowRight
            aria-hidden
            className="size-5 text-gold-ink transition-transform group-hover:translate-x-1"
          />
        </Link>
      </header>

      {featured && life.birthDate && (
        <FeaturedDiscovery
          life={life}
          birthDate={life.birthDate}
          today={today}
          discovery={featured}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {daily && (
          <DiscoveryCard
            title="Today’s discovery"
            discovery={daily}
            className="bg-tint-sage"
          />
        )}
        {flashback && (
          <DiscoveryCard
            title="From your past"
            discovery={flashback}
            className="bg-tint-rose"
          />
        )}
      </div>

      <section aria-labelledby="collection-title">
        <h2 id="collection-title" className="font-serif text-3xl">
          Your collection
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {categories.map(({ category, count }) => (
            <li
              key={category.id}
              className="flex items-center gap-3 rounded-2xl bg-surface p-4"
            >
              <CategoryIcon category={category} />
              <span className="min-w-0">
                <span className="block text-2xl leading-tight font-semibold">
                  {count}
                </span>
                <span className="block truncate text-ink-soft">
                  {category.name}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recent-title">
        <h2 id="recent-title" className="font-serif text-3xl">
          Latest events
        </h2>
        <ul className="mt-3 divide-y divide-line">
          {recent.map((event) => {
            const category = categoryById.get(event.categoryId);
            const length = durationInDays(event.dates, today);
            return (
              <li key={event.id} className="flex items-center gap-4 py-4">
                {category && <CategoryIcon category={category} />}
                <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                  <p className="font-medium">{event.title}</p>
                  <p className="text-ink-soft">
                    {describeDates(event.dates)}
                    {event.dates.kind === "range" && ` · ${length} days`}
                    {event.dates.kind === "ongoing" &&
                      ` · ongoing, day ${length}`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function FeaturedDiscovery({
  life,
  birthDate,
  today,
  discovery,
}: {
  life: Life;
  birthDate: CalendarDate;
  today: CalendarDate;
  discovery: Discovery;
}) {
  const highlighted = new Set(discovery.events.map((event) => event.id));
  const colorById = new Map(
    life.categories.map((category) => [category.id, category.color]),
  );
  const ray = discovery.events[0].dates.start;
  // Highlighted dots come last so that nothing covers them.
  const marks = pastEvents(life, today)
    .map((event) => ({
      id: event.id,
      date: event.dates.start,
      color: colorById.get(event.categoryId) ?? "gold",
      isHighlighted: highlighted.has(event.id),
    }))
    .sort((a, b) => Number(a.isHighlighted) - Number(b.isHighlighted));

  return (
    <section
      aria-label="Featured discovery"
      className="grid animate-rise items-center gap-x-10 gap-y-6 rounded-[2rem] bg-plate p-6 text-plate-ink sm:p-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
    >
      <div>
        <p className="text-plate-soft">
          {discovery.kind === "coincidence" ? "A coincidence" : "Calculated"}
        </p>
        <h2 className="mt-2 font-serif text-4xl leading-[1.1] sm:text-5xl">
          {keepNumbersTogether(discovery.text)}
        </h2>
        <p className="mt-5 max-w-prose text-plate-soft">
          Each turn of the spiral is one year, starting from birth and ending
          today. Events on the same day of the year line up, and the dotted line
          marks {formatDayAndMonth(ray)}.
        </p>
        <div className="mt-3">
          <DiscoveryEvidence discovery={discovery} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-lg">
        <LifeSpiral
          start={birthDate}
          end={today}
          marks={marks}
          ray={ray}
          label={`A spiral with one turn for each year of life and a dot for each of ${marks.length} events. ${highlighted.size} dots line up on ${formatDayAndMonth(ray)}.`}
        />
      </div>
    </section>
  );
}

function DiscoveryCard({
  title,
  discovery,
  className,
}: {
  title: string;
  discovery: Discovery;
  className: string;
}) {
  return (
    <section className={`rounded-[1.75rem] p-6 sm:p-8 ${className}`}>
      <h2 className="font-medium">{title}</h2>
      <p className="mt-2 mb-3 font-serif text-3xl leading-[1.15]">
        {keepNumbersTogether(discovery.text)}
      </p>
      <DiscoveryEvidence discovery={discovery} />
    </section>
  );
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-12" role="status">
      <span className="sr-only">Working out today&rsquo;s discoveries</span>
      <div className="h-24 w-3/4 rounded-3xl bg-surface" />
      <div className="h-[34rem] rounded-[2rem] bg-plate" />
      <div className="h-44 rounded-[1.75rem] bg-surface" />
    </div>
  );
}
