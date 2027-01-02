"use client";

import { AnimatePresence, motion } from "motion/react";
import { Star } from "lucide-react";
import { useState } from "react";
import { sfx } from "@/lib/sound";
import type { Review } from "@/types/db";

export function ReviewShowcase({ reviews }: { reviews: Review[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (reviews.length === 0) {
    return (
      <p className="story-card bg-cream-soft p-8 text-sm text-muted">
        Verified reviews from enrolled students are published here once approved.
      </p>
    );
  }

  const current = reviews[activeIdx] ?? reviews[0];
  const rating = Math.min(5, Math.max(1, current.rating || 5));

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Big Tactile Quote Card */}
      <div className="lg:col-span-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 14, rotate: -0.6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="story-card bg-mustard p-7 text-ink sm:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="flex items-center gap-1"
                aria-label={`${rating} out of 5 stars`}
              >
                {Array.from({ length: rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 fill-tomato text-ink"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="story-sticker font-script rounded-full bg-pink px-3.5 py-0.5 text-base font-bold text-ink">
                Verified student
              </span>
            </div>

            <blockquote
              aria-live="polite"
              className="display-quote mt-6 text-ink"
            >
              &ldquo;{current.comment}&rdquo;
            </blockquote>

            <div className="mt-8 flex items-center gap-4 border-t-2 border-ink/20 pt-5">
              <span className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream-soft text-lg font-bold text-ink">
                {current.student_name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="font-display text-lg text-ink">
                  {current.student_name}
                </p>
                {current.course_label && (
                  <p className="text-xs font-bold uppercase tracking-wider text-ink/75">
                    {current.course_label}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Selector Cards */}
      <div className="space-y-3 lg:col-span-4">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted">
          Pick a student story
        </p>
        <div
          className="space-y-2.5"
          role="tablist"
          aria-label="Student reviews"
        >
          {reviews.map((rev, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={rev.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  sfx.tap();
                  setActiveIdx(idx);
                }}
                className={`relative flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl border-2 border-ink px-4 py-3 text-left transition-all duration-200 ${
                  active
                    ? "-translate-y-0.5 bg-teal text-cream shadow-[4px_4px_0_#2B1B17]"
                    : "bg-cream-soft text-ink hover:bg-pink/55 hover:shadow-[3px_3px_0_#2B1B17]"
                }`}
              >
                <span className="flex items-baseline gap-3">
                  <span
                    className={`mono-index text-xs font-extrabold ${
                      active ? "text-mustard" : "text-tomato"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="text-sm font-bold">{rev.student_name}</span>
                </span>
                <span
                  className={`text-[11px] font-bold uppercase ${
                    active ? "text-cream/90" : "text-muted"
                  }`}
                >
                  {active ? "Reading" : rev.course_label || "View"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
