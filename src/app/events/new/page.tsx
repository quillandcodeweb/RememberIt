import type { Metadata } from "next";
import { ComingNext } from "@/components/coming-next";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "Add event" };

export default function NewEventPage() {
  return (
    <>
      <PageTitle title="What happened?">
        You can&rsquo;t save events yet. A form that forgets what you type would
        be a poor start for an app called RememberIt.
      </PageTitle>
      <ComingNext
        phase="Arrives in Phase 3"
        title="Logging in seconds"
        intro="Events need a private account to live in. Accounts come first, in Phase 2."
        items={[
          "Type what happened and get a category suggestion",
          "Choose one day, a stretch of days, or still going",
          "Record anything from any past year",
          "Create your own categories and extra fields",
        ]}
      />
    </>
  );
}
