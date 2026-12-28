export default function Loading() {
  return (
    <div
      className="flex min-h-[70svh] items-center justify-center bg-paper px-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span
          className="h-6 w-6 animate-spin border-2 border-rule border-t-accent"
          aria-hidden="true"
        />
        <span className="mono-index text-[11px] uppercase text-muted">
          Loading...
        </span>
      </div>
    </div>
  );
}
