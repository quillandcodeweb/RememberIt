"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  parseCalendarDate,
  todayOnThisDevice,
  toIsoDate,
  type CalendarDate,
} from "@/lib/dates/calendar-date";

// Someone may leave the page open overnight, so look again when they return.
function subscribe(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/**
 * Today on this device. It is null while the server prepares the page, because
 * the server cannot know what day it is where the reader lives.
 */
export function useToday(): CalendarDate | null {
  const iso = useSyncExternalStore<string | null>(
    subscribe,
    () => toIsoDate(todayOnThisDevice()),
    () => null,
  );
  return useMemo(() => (iso ? parseCalendarDate(iso) : null), [iso]);
}
