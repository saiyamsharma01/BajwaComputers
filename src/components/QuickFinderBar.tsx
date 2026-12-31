"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const COURSE_HINTS = ["basic", "dca", "adca", "word", "internet", "photoshop", "typing", "hindi", "punjabi", "python", "html", "css", "javascript", "programming", "ai"];

/**
 * Real working quick-finder right below the hero.
 * Intelligently routes course queries to /courses and document/cyber queries to /services?q=...
 */
export function QuickFinderBar() {
  const router = useRouter();
  const [value, setValue] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (!q) {
      router.push("/services");
      return;
    }
    const lower = q.toLowerCase();
    const isCourse = COURSE_HINTS.some((kw) => lower.includes(kw));
    if (isCourse) {
      router.push(`/courses?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/services?q=${encodeURIComponent(q)}`);
    }
  }

  return (
    <search className="w-full">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 bg-white p-2 shadow-xl sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Search a service or course (e.g. Passport, PAN, DCA, Typing, AI)..."
            aria-label="Quick search courses and cyber cafe services"
            className="min-h-[48px] w-full bg-transparent pl-10 pr-3 text-base text-ink placeholder:text-muted/80 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="tap-press inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 bg-accent px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-accent-hover"
        >
          <span>Find Now</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </search>
  );
}
