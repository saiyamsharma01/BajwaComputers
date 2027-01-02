"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
import { sfx } from "@/lib/sound";

export function ServicesTicker({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  const safeItems =
    items.length > 0
      ? items
      : [
          "ISO 9001-2015 Certified",
          "Practical Lab Training",
          "Printing & Lamination",
          "Govt. Online Forms",
          "Computer Accessories",
          "Trusted in Batala",
        ];

  const loop = [...safeItems, ...safeItems];

  return (
    <section
      aria-label="Highlights ticker"
      className="marquee-wrap relative flex items-center border-y-2 border-ink bg-mustard text-ink"
    >
      <div className="min-w-0 flex-1 overflow-hidden py-3">
        <div
          className="marquee-track items-center gap-6"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          {loop.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-6 whitespace-nowrap text-xs font-extrabold uppercase tracking-wider text-ink sm:text-sm"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-base text-tomato">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          sfx.tap();
          setPaused((p) => !p);
        }}
        aria-label={paused ? "Resume ticker" : "Pause ticker"}
        aria-pressed={paused}
        className="grid h-12 w-12 shrink-0 place-items-center border-l-2 border-ink bg-cream text-ink transition-colors hover:bg-pink"
      >
        {paused ? (
          <Play className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Pause className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </section>
  );
}
