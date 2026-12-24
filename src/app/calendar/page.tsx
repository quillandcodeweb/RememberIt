import type { Metadata } from "next";
import { ComingNext } from "@/components/coming-next";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return (
    <>
      <PageTitle title="Calendar">Every day you have recorded, in one place.</PageTitle>
      <ComingNext
        phase="Arrives in Phase 4"
        title="Your years, month by month"
        intro="The calendar needs events to show, so it follows accounts and event logging."
        items={[
          "Move through months and jump to any past year",
          "See each category in its own colour",
          "Follow trips and ongoing events across their days",
          "Pick an empty day and add what happened",
        ]}
      />
    </>
  );
}
