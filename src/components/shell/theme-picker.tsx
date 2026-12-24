"use client";

import { THEME_CHOICES, type ThemeChoice } from "@/lib/theme";
import { useTheme } from "./use-theme";

const LABELS: Record<ThemeChoice, string> = {
  system: "Match my device",
  light: "Light",
  dark: "Dark",
};

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  return (
    <fieldset>
      <legend className="font-serif text-3xl">Appearance</legend>
      <p className="mt-2 text-ink-soft">Remembered on this device.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {THEME_CHOICES.map((choice) => (
          <label
            key={choice}
            className="flex h-12 cursor-pointer items-center rounded-full border border-line px-6 transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold"
          >
            <input
              type="radio"
              name="theme"
              value={choice}
              checked={theme === choice}
              onChange={() => setTheme(choice)}
              className="sr-only"
            />
            {LABELS[choice]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
