"use client";

import {
  CalendarDays,
  House,
  Plus,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Destination = { href: string; label: string; icon: LucideIcon };

const HOME: Destination = { href: "/home", label: "Home", icon: House };
const CALENDAR: Destination = {
  href: "/calendar",
  label: "Calendar",
  icon: CalendarDays,
};
const ADD: Destination = { href: "/events/new", label: "Add event", icon: Plus };
const INSIGHTS: Destination = {
  href: "/insights",
  label: "Insights",
  icon: Sparkles,
};
const PROFILE: Destination = {
  href: "/profile",
  label: "Profile",
  icon: UserRound,
};

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden flex-col gap-8 md:flex">
      <Link
        href={ADD.href}
        aria-current={pathname === ADD.href ? "page" : undefined}
        className="flex h-12 items-center justify-center gap-2 rounded-full bg-ink font-medium text-page transition-transform hover:-translate-y-0.5 active:translate-y-0"
      >
        <Plus aria-hidden className="size-5" />
        {ADD.label}
      </Link>
      <ul className="flex flex-col gap-1">
        {[HOME, CALENDAR, INSIGHTS, PROFILE].map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="flex h-11 items-center gap-3 rounded-full px-4 text-ink-soft transition-colors hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:font-medium aria-[current=page]:text-ink"
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-raised pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {[HOME, CALENDAR, ADD, INSIGHTS, PROFILE].map(
          ({ href, label, icon: Icon }) => (
            <li key={href} className="flex justify-center">
              {href === ADD.href ? (
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={pathname === href ? "page" : undefined}
                  className="-mt-5 grid size-15 place-items-center rounded-full bg-ink text-page ring-4 ring-page transition-transform active:scale-95"
                >
                  <Icon aria-hidden className="size-7" />
                </Link>
              ) : (
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className="flex w-full flex-col items-center justify-center gap-1 text-xs text-ink-soft aria-[current=page]:font-semibold aria-[current=page]:text-ink"
                >
                  <Icon aria-hidden className="size-5" />
                  {label}
                </Link>
              )}
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
