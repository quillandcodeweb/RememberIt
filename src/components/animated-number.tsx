"use client";

import { useEffect, useRef } from "react";

const DURATION_MS = 900;
const format = new Intl.NumberFormat("en-GB");

/** Counts up the last stretch to `value`. The real value is always in the HTML. */
export function AnimatedNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const from = Math.max(0, value - 60);
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, (now - startedAt) / DURATION_MS);
      const eased = 1 - (1 - progress) ** 3;
      element.textContent = format.format(
        Math.round(from + (value - from) * eased),
      );
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      element.textContent = format.format(value);
    };
  }, [value]);

  return <span ref={ref}>{format.format(value)}</span>;
}
