type ComingNextProps = {
  title: string;
  /** What the page will do, in one or two sentences. */
  intro: string;
  phase: string;
  items: readonly string[];
};

/** Says plainly what a page will do, instead of showing controls that do nothing. */
export function ComingNext({ title, intro, phase, items }: ComingNextProps) {
  return (
    <section className="rounded-[1.75rem] bg-surface p-6 sm:p-10">
      <p className="text-gold-ink">{phase}</p>
      <h2 className="mt-1 font-serif text-3xl">{title}</h2>
      <p className="mt-3 max-w-prose text-ink-soft">{intro}</p>
      <ul className="mt-6 grid gap-x-10 border-t border-line sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="border-b border-line py-3">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
