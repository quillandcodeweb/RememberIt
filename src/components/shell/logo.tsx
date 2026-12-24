import { buildSpiral, SPIRAL_SIZE } from "@/lib/spiral/spiral";

const { path } = buildSpiral(
  { year: 2000, month: 7, day: 1 },
  { year: 2002, month: 12, day: 1 },
);

/** Two and a half years of the life spiral, used as the mark. */
export function Logo() {
  const inset = 202;
  return (
    <span className="flex items-center gap-2.5">
      <svg
        viewBox={`${inset} ${inset} ${SPIRAL_SIZE - inset * 2} ${SPIRAL_SIZE - inset * 2}`}
        className="size-8"
        aria-hidden
      >
        <path
          d={path}
          fill="none"
          stroke="var(--gold)"
          strokeWidth="17"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-serif text-2xl leading-none tracking-tight">
        RememberIt
      </span>
    </span>
  );
}
