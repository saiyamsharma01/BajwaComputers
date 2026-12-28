export function ServicesTicker({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div
      className="marquee-wrap overflow-hidden bg-cobalt text-white hairline-b-dark"
      aria-label="Courses and services summary"
    >
      <div className="marquee-track flex items-center py-3">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            aria-hidden={idx >= items.length}
            className="flex shrink-0 items-center gap-5 px-5"
          >
            <span className="mono-index text-[11px] uppercase text-slate-100">
              {item}
            </span>
            <span
              className="h-1 w-1 shrink-0 rounded-full bg-accent"
              aria-hidden="true"
            />
          </span>
        ))}
      </div>
    </div>
  );
}
