import Link from "next/link";
import { PageTitle } from "@/components/page-title";

export default function NotFound() {
  return (
    <>
      <PageTitle title="We have no record of this page">
        The address may be mistyped, or the page may have moved.
      </PageTitle>
      <Link
        href="/home"
        className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-medium text-page"
      >
        Go to Home
      </Link>
    </>
  );
}
