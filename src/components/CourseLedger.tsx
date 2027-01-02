"use client";

import Link from "next/link";
import { ArrowUpRight, Check, Clock, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { FramedImage } from "@/components/FramedImage";
import { sfx } from "@/lib/sound";
import { formatCurrency } from "@/lib/utils";
import type { Course } from "@/types/db";

const BADGE_PALETTES = [
  "bg-mustard text-ink",
  "bg-pink text-ink",
  "bg-teal text-cream",
  "bg-tomato text-cream",
];

export function CourseLedger({ courses }: { courses: Course[] }) {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))],
    [courses]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const filteredCourses = useMemo(
    () =>
      selectedCategory === "All"
        ? courses
        : courses.filter((c) => c.category === selectedCategory),
    [courses, selectedCategory]
  );

  const [activeId, setActiveId] = useState<string>(courses[0]?.id ?? "");
  const activeCourse =
    filteredCourses.find((c) => c.id === activeId) ?? filteredCourses[0] ?? null;

  if (courses.length === 0) {
    return (
      <div className="story-card bg-cream-soft p-8 text-sm text-muted">
        New batches and course syllabi will be published here shortly. Call our
        desk for current program availability.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Category Filter Pills with Sliding layoutId Active State */}
      {categories.length > 2 && (
        <div
          role="tablist"
          aria-label="Filter courses by category"
          className="flex flex-wrap gap-2.5"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  sfx.tap();
                  setSelectedCategory(cat);
                  const first =
                    cat === "All"
                      ? courses[0]
                      : courses.find((c) => c.category === cat);
                  if (first) setActiveId(first.id);
                }}
                className={`relative min-h-[42px] rounded-full border-2 border-ink px-4 text-xs font-extrabold uppercase tracking-wider transition-colors sm:text-sm ${
                  active ? "text-cream" : "bg-cream-soft text-ink hover:bg-mustard/60"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="course-ledger-filter"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-full bg-teal"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Tactile Numbered Course Cards */}
        <div className="space-y-3 lg:col-span-7">
          {filteredCourses.map((course, idx) => {
            const globalIdx = courses.findIndex((c) => c.id === course.id);
            const displayIndex = String((globalIdx >= 0 ? globalIdx : idx) + 1).padStart(
              2,
              "0"
            );
            const isSelected = course.id === activeCourse?.id;
            const badgeTone =
              BADGE_PALETTES[(globalIdx >= 0 ? globalIdx : idx) % BADGE_PALETTES.length];

            return (
              <motion.div
                key={course.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: Math.min(0.24, idx * 0.03),
                  duration: 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Link
                  href={`/courses/${course.slug}`}
                  onMouseEnter={() => setActiveId(course.id)}
                  onFocus={() => setActiveId(course.id)}
                  onClick={() => sfx.tap()}
                  className={`group flex min-h-[74px] items-center justify-between gap-4 rounded-2xl border-2 border-ink p-3.5 transition-all duration-200 sm:px-5 sm:py-4 ${
                    isSelected
                      ? "-translate-x-0.5 -translate-y-0.5 bg-cream-soft shadow-[6px_6px_0_#2B1B17]"
                      : "bg-cream-deep/65 hover:-translate-y-0.5 hover:bg-cream-soft hover:shadow-[4px_4px_0_#2B1B17]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`mono-index grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink text-xs font-extrabold shadow-[2px_2px_0_#2B1B17] ${badgeTone}`}
                    >
                      {displayIndex}
                    </span>

                    <div className="min-w-0">
                      <h3 className="font-display text-xl leading-tight text-ink sm:text-2xl">
                        {course.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-ink/40 bg-cream px-2.5 py-0.5 text-[11px] font-bold text-ink">
                          {course.category}
                        </span>
                        {course.duration && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{course.duration}</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted lg:hidden">
                        {course.short_description}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink transition-all duration-200 ${
                      isSelected
                        ? "rotate-0 bg-tomato text-cream"
                        : "bg-cream text-ink group-hover:bg-mustard"
                    }`}
                  >
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Right: Sticky Storybook Live Preview Card (Desktop) */}
        {activeCourse && (
          <aside className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block lg:self-start">
            <div className="space-y-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCourse.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="story-card overflow-hidden bg-cream-soft"
                >
                  {activeCourse.thumbnail_url ? (
                    <div className="border-b-2 border-ink">
                      <FramedImage
                        src={activeCourse.thumbnail_url}
                        alt={activeCourse.title}
                        aspectClass="aspect-[16/9]"
                        targetRatio={16 / 9}
                        fit="cover"
                        sizes="(max-width: 1280px) 40vw, 480px"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between border-b-2 border-ink bg-teal px-6 py-4 text-cream">
                      <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-mustard">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>{activeCourse.category}</span>
                      </span>
                      <span className="mono-index text-xs font-bold text-cream/90">
                        {activeCourse.duration || "Flexible"}
                      </span>
                    </div>
                  )}

                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border-2 border-ink bg-pink px-3 py-0.5 text-xs font-extrabold text-ink">
                        {activeCourse.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
                        <Clock className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                        <span>{activeCourse.duration || "Flexible batch"}</span>
                      </span>
                    </div>

                    <h3 className="font-display mt-3 text-2xl uppercase leading-[1.04] text-ink sm:text-[28px]">
                      {activeCourse.title}
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
                      {activeCourse.full_description || activeCourse.short_description}
                    </p>

                    {activeCourse.highlights.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t-2 border-ink/15 pt-4">
                        {activeCourse.highlights.slice(0, 4).map((item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm font-medium text-ink"
                          >
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-ink bg-mustard text-ink">
                              <Check className="h-3 w-3" aria-hidden="true" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-4 border-t-2 border-ink pt-4">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          Tuition
                        </p>
                        <p className="font-display text-lg leading-snug text-ink sm:text-xl">
                          {activeCourse.fee_amount !== null
                            ? formatCurrency(
                                activeCourse.fee_amount,
                                activeCourse.fee_currency
                              )
                            : activeCourse.fee_note || "Contact desk"}
                        </p>
                      </div>
                      <Link
                        href={`/courses/${activeCourse.slug}`}
                        onClick={() => sfx.tap()}
                        className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap bg-tomato px-5 text-sm font-bold text-cream"
                      >
                        <span>View syllabus</span>
                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Compact Guidance Card to keep right column balanced while scrolling */}
              <div className="story-card flex items-center justify-between gap-4 bg-mustard/80 px-5 py-4">
                <div className="min-w-0">
                  <p className="font-display text-base uppercase leading-tight text-ink">
                    Not sure which batch?
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-ink/80">
                    Visit our Batala desk for a free course roadmap.
                  </p>
                </div>
                <Link
                  href="/contact"
                  onClick={() => sfx.tap()}
                  className="story-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap bg-cream-soft px-4 text-xs font-extrabold uppercase tracking-wide text-ink"
                >
                  <span>Ask desk</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
