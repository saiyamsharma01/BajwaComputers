"use client";

import { useEffect, useState } from "react";

/**
 * Real-time IST (Asia/Kolkata) open/closed indicator for the Batala center.
 * Mon–Sat, 8:00 AM – 7:00 PM IST.
 */
export function CenterOpenBadge({ dark = true }: { dark?: boolean }) {
  const [status, setStatus] = useState<{ open: boolean; label: string } | null>(
    null
  );

  useEffect(() => {
    const compute = () => {
      const now = new Date();
      const istParts = new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false,
      }).formatToParts(now);

      const weekday = istParts.find((p) => p.type === "weekday")?.value ?? "";
      const hour = Number(istParts.find((p) => p.type === "hour")?.value ?? 0);
      const isSunday = weekday.toLowerCase().startsWith("sun");
      const open = !isSunday && hour >= 8 && hour < 19;

      setStatus({
        open,
        label: open
          ? "Open Now · Until 7:00 PM IST"
          : isSunday
          ? "Closed Sunday · Opens Mon 8 AM"
          : "Closed · Opens 8:00 AM IST",
      });
    };

    compute();
    const id = window.setInterval(compute, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!status) {
    return (
      <span
        className={`mono-index text-[10px] uppercase ${
          dark ? "text-slate-200" : "text-muted"
        }`}
      >
        Mon–Sat · 8 AM – 7 PM
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`h-2 w-2 shrink-0 rounded-full ${
          status.open ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
        }`}
        aria-hidden="true"
      />
      <span
        className={`mono-index text-[10px] uppercase ${
          dark ? "text-slate-100" : "text-ink"
        }`}
      >
        {status.label}
      </span>
    </span>
  );
}
