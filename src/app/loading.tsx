export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="grain-surface flex min-h-screen flex-col items-center justify-center bg-cream px-6 text-center text-ink"
    >
      <div className="story-card flex max-w-md flex-col items-center bg-cream-soft px-8 py-10">
        <span className="story-sticker font-script inline-block rounded-full bg-pink px-4 py-1 text-lg font-bold text-ink">
          Just a moment…
        </span>

        <div className="mt-6 flex items-center gap-2" aria-hidden="true">
          {["B", "A", "J", "W", "A"].map((letter, i) => (
            <span
              key={`${letter}-${i}`}
              style={{ animationDelay: `${i * 0.09}s` }}
              className={`font-display grid h-12 w-12 animate-bounce place-items-center rounded-xl border-2 border-ink text-xl font-extrabold shadow-[3px_3px_0_#2B1B17] ${
                i % 3 === 0
                  ? "bg-mustard text-ink"
                  : i % 3 === 1
                  ? "bg-teal text-cream"
                  : "bg-tomato text-cream"
              }`}
            >
              {letter}
            </span>
          ))}
        </div>

        <p className="font-display mt-6 text-2xl font-extrabold uppercase text-ink">
          Loading Bajwa Computers
        </p>
        <p className="mt-1.5 text-sm font-medium text-muted">
          Preparing courses, services &amp; fresh pages…
        </p>

        <div className="mt-6 h-3.5 w-56 overflow-hidden rounded-full border-2 border-ink bg-cream p-0.5 shadow-[2px_2px_0_#2B1B17]">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-mustard" />
        </div>
      </div>
    </div>
  );
}
