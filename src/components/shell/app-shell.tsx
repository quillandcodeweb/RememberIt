import Link from "next/link";
import { ViewTransition } from "react";
import { Logo } from "./logo";
import { MobileNav, SidebarNav } from "./navigation";
import { ThemeToggle } from "./theme-toggle";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-ink px-4 py-3 text-page focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <header className="flex items-center justify-between py-3 pr-3 pl-5 md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:gap-10 md:border-r md:border-line md:px-5 md:py-8">
        <Link href="/home" className="rounded-lg md:px-2" aria-label="RememberIt, home">
          <Logo />
        </Link>
        <SidebarNav />
        <div className="md:mt-auto">
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-6xl px-5 pt-3 pb-32 md:px-10 md:pt-10 md:pb-20 lg:px-14"
      >
        <ViewTransition>{children}</ViewTransition>
      </main>

      <MobileNav />
    </div>
  );
}
