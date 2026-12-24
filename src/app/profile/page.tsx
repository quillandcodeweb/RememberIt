import type { Metadata } from "next";
import { ComingNext } from "@/components/coming-next";
import { PageTitle } from "@/components/page-title";
import { ThemePicker } from "@/components/shell/theme-picker";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <>
      <PageTitle title="Profile" />
      <ThemePicker />
      <div className="mt-12">
        <ComingNext
          phase="Arrives in Phases 2 and 6"
          title="Your account"
          intro="Accounts come in Phase 2. The rest of your settings follow in Phase 6."
          items={[
            "Sign in to a private account",
            "Date of birth and time zone",
            "Download everything you have recorded",
            "Delete your account and its data",
          ]}
        />
      </div>
    </>
  );
}
