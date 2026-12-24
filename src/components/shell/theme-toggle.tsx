"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./use-theme";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  function toggle() {
    const isDark =
      theme === "dark" ||
      (theme !== "light" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark"
      className="grid size-11 cursor-pointer place-items-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
    >
      <Moon aria-hidden className="size-5 dark:hidden" />
      <Sun aria-hidden className="hidden size-5 dark:block" />
    </button>
  );
}
