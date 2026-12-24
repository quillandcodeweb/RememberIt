import type { Metadata } from "next";
import { HomeView } from "@/components/home/home-view";
import { SampleNotice } from "@/components/sample-notice";
import { SAMPLE_LIFE } from "@/lib/events/sample-life";

export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <>
      <SampleNotice />
      <HomeView life={SAMPLE_LIFE} />
    </>
  );
}
