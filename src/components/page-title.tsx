export function PageTitle({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-10 animate-rise">
      <h1 className="font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl">
        {title}
      </h1>
      {children && (
        <p className="mt-3 max-w-prose text-lg text-ink-soft">{children}</p>
      )}
    </header>
  );
}
