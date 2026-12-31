"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

export function ServicesTicker({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;
  const doubled = [...items, ...items];

  return (
    <div
      className="marquee-wrap relative flex items-center overflow-hidden bg-cobalt text-white hairline-b-dark"
      aria-label="Courses and services summary"
    >
      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          className="marquee-track flex items-center py-3"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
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

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? "Resume ticker animation" : "Pause ticker animation"}
        className="tap-press relative z-10 grid h-11 w-11 shrink-0 place-items-center border-l border-white/15 bg-cobalt text-white transition-colors hover:bg-primary hover:text-amber-300"
      >
        {paused ? (
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
