import type { Metadata } from "next";
import { ComingNext } from "@/components/coming-next";
import { DateExplorer } from "@/components/insights/date-explorer";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Insights" };

export default function InsightsPage() {
  return (
    <>
      <PageTitle title="Insights">
        A single date already holds a few surprises. Many dates hold patterns.
      </PageTitle>
      <DateExplorer />
      <div className="mt-6">
        <ComingNext
          phase="Arrives in Phase 5"
          title="Patterns across your events"
          intro="Once you have logged events, RememberIt will look for these. Each result will list the events behind it."
          items={[
            "Your busiest months, years and weekdays",
            "The longest and shortest gaps between events",
            "Your age when things happened",
            "Dates that repeat across different years",
            "Records, such as your longest trip",
            "This year compared with last year",
          ]}
        />
      </div>
    </>
  );
}
