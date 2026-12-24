import { Evidence } from "@/components/evidence";
import type { Discovery } from "@/lib/discoveries/life-discoveries";
import { describeDates } from "@/lib/events/event-dates";

export function DiscoveryEvidence({ discovery }: { discovery: Discovery }) {
  return (
    <Evidence>
      <p className="max-w-prose">{discovery.how}</p>
      <ul className="mt-3 divide-y divide-current/15">
        {discovery.events.map((event) => (
          <li
            key={event.id}
            className="flex flex-wrap justify-between gap-x-6 py-2"
          >
            <span>{event.title}</span>
            <span className="opacity-80">{describeDates(event.dates)}</span>
          </li>
        ))}
      </ul>
    </Evidence>
  );
}
