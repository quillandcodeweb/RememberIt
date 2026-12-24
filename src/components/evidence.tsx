import { ChevronDown } from "lucide-react";

/** "How do we know?" Every result in the app can be opened and checked. */
export function Evidence({ children }: { children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 underline decoration-1 underline-offset-4">
        How do we know?
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="animate-rise pt-1 pb-2">{children}</div>
    </details>
  );
}
