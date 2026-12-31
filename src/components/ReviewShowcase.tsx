"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Review } from "@/types/db";

export function ReviewShowcase({ reviews }: { reviews: Review[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (reviews.length === 0) {
    return (
      <p className="py-10 hairline-t hairline-b text-sm text-muted">
        Verified reviews from enrolled students are published here once approved.
      </p>
    );
  }

  const current = reviews[activeIdx] ?? reviews[0];

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <span
              className="font-display block text-6xl leading-none text-accent/80 select-none"
              aria-hidden="true"
            >
              &ldquo;
            </span>
            <blockquote
              aria-live="polite"
              className="display-quote -mt-3 text-primary"
            >
              {current.comment}
            </blockquote>
            <div className="mt-8 flex items-center gap-4">
              <span className="h-px w-10 bg-accent" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-ink">{current.student_name}</p>
                {current.course_label && (
                  <p className="mono-index text-[11px] uppercase text-muted">
                    {current.course_label}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Selector Index */}
      <div className="lg:col-span-4">
        <p className="mono-index mb-3 text-[10px] uppercase text-muted">
          Select Student Voice
        </p>
        <div
          className="divide-y divide-rule hairline-t hairline-b"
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
                onClick={() => setActiveIdx(idx)}
                className={`relative flex min-h-[54px] w-full items-center justify-between gap-3 pl-3 py-3 text-left transition-colors ${
                  active
                    ? "text-primary"
                    : "text-muted hover:text-primary"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="review-active-bar"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute bottom-2 left-0 top-2 w-[2px] bg-accent"
                    aria-hidden="true"
                  />
                )}
                <span className="flex items-baseline gap-3">
                  <span
                    className={`mono-index text-xs ${
                      active ? "text-accent" : "text-muted/70"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className={`text-sm ${
                      active ? "font-bold text-primary" : "font-medium"
                    }`}
                  >
                    {rev.student_name}
                  </span>
                </span>
                <span className="mono-index text-[10px] uppercase">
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
