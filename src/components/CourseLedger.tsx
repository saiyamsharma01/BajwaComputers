"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Clock,
  LayoutGrid,
  List,
  Rows3,
  Sparkles,
  Table2,
} from "lucide-react";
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

const CARD_TOP_ACCENTS = [
  "bg-mustard/25",
  "bg-pink/25",
  "bg-teal/10",
  "bg-cream-deep/70",
];

export function CourseLedger({ courses }: { courses: Course[] }) {
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean)))],
    [courses]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [viewMode, setViewMode] = useState<"grid" | "list" | "compact" | "table">("grid");
  const filteredCourses = useMemo(
    () =>
      selectedCategory === "All"
        ? courses
        : courses.filter((c) => c.category === selectedCategory),
    [courses, selectedCategory]
  );

  const [spotlightId, setSpotlightId] = useState<string>(courses[0]?.id ?? "");
  const spotlightCourse =
    filteredCourses.find((c) => c.id === spotlightId) ?? filteredCourses[0] ?? null;

  if (courses.length === 0) {
    return (
      <div className="story-card bg-cream-soft p-8 text-sm text-muted">
        New batches and course syllabi will be published here shortly. Call our
        desk for current program availability.
      </div>
    );
  }

  // Compute trailing CTA card span so the 3-column desktop grid has ZERO empty holes
  const remainder = filteredCourses.length % 3;
  const ctaColSpan =
    remainder === 2
      ? "lg:col-span-1"
      : remainder === 1
      ? "lg:col-span-2"
      : "lg:col-span-3";

  return (
    <div className="space-y-7">
      {/* Toolbar: Category Filter Pills + List/Grid View Toggle (Default: List) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {categories.length > 2 ? (
          <div
            role="tablist"
            aria-label="Filter courses by category"
            className="flex flex-wrap items-center gap-2.5"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const count =
                cat === "All"
                  ? courses.length
                  : courses.filter((c) => c.category === cat).length;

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
                    if (first) setSpotlightId(first.id);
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
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <span>{cat}</span>
                    <span
                      className={`mono-index rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                        active
                          ? "bg-cream/20 text-cream"
                          : "bg-ink/10 text-ink/75"
                      }`}
                    >
                      {count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        {/* Grid / List / Compact / Table Toggle (Default: Grid) */}
        <div
          role="group"
          aria-label="Course layout view"
          className="inline-flex w-fit max-w-full shrink-0 flex-wrap items-center gap-0.5 rounded-full border-2 border-ink bg-cream-soft p-1 shadow-[3px_3px_0_#2B1B17]"
        >
          {(
            [
              { id: "grid", label: "Grid", Icon: LayoutGrid },
              { id: "list", label: "List", Icon: List },
              { id: "compact", label: "Compact", Icon: Rows3 },
              { id: "table", label: "Table", Icon: Table2 },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  sfx.tap();
                  setViewMode(id);
                }}
                className={`relative inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-extrabold uppercase tracking-wider transition-colors sm:px-3.5 ${
                  active ? "text-cream" : "text-ink hover:text-tomato"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="course-view-toggle"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-0 rounded-full bg-teal"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Width Spotlight Preview Deck (Zero vertical gap!) */}
      {spotlightCourse && (
        <AnimatePresence mode="wait">
          <motion.div
            key={spotlightCourse.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="story-card overflow-hidden bg-cream-soft"
          >
            <div className="grid lg:grid-cols-12">
              {/* Left Visual / Editorial Header */}
              <div className="flex flex-col justify-between border-b-2 border-ink bg-teal p-6 text-cream lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:p-7">
                {spotlightCourse.thumbnail_url ? (
                  <div className="mb-5 overflow-hidden rounded-xl border-2 border-ink bg-cream-soft shadow-[3px_3px_0_#2B1B17]">
                    <FramedImage
                      src={spotlightCourse.thumbnail_url}
                      alt={spotlightCourse.title}
                      aspectClass="aspect-[16/9]"
                      targetRatio={16 / 9}
                      fit="cover"
                      sizes="(max-width: 1024px) 100vw, 480px"
                    />
                  </div>
                ) : (
                  <div className="mb-5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mustard px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Featured</span>
                    </span>
                    <span className="mono-index text-xs font-bold text-cream/85">
                      {spotlightCourse.duration || "Flexible batch"}
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border-2 border-ink bg-pink px-3 py-0.5 text-xs font-extrabold text-ink">
                      {spotlightCourse.category}
                    </span>
                    {spotlightCourse.duration && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-mustard">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{spotlightCourse.duration}</span>
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-3 text-2xl uppercase leading-[1.03] text-cream sm:text-3xl">
                    {spotlightCourse.title}
                  </h3>
                </div>
              </div>

              {/* Right Details, Highlights & Action */}
              <div className="flex flex-col justify-between p-6 lg:col-span-7 lg:p-7">
                <div>
                  <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
                    {spotlightCourse.full_description ||
                      spotlightCourse.short_description}
                  </p>

                  {spotlightCourse.highlights.length > 0 && (
                    <ul className="mt-5 grid gap-2.5 border-t-2 border-ink/15 pt-4 sm:grid-cols-2">
                      {spotlightCourse.highlights.slice(0, 4).map((item, i) => (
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
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink pt-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                      Tuition
                    </p>
                    <p className="font-display text-lg leading-snug text-ink sm:text-xl">
                      {spotlightCourse.fee_amount !== null
                        ? formatCurrency(
                            spotlightCourse.fee_amount,
                            spotlightCourse.fee_currency
                          )
                        : spotlightCourse.fee_note ||
                          "Contact center for current batch fee"}
                    </p>
                  </div>
                  <Link
                    href={`/courses/${spotlightCourse.slug}`}
                    onClick={() => sfx.tap()}
                    className="story-btn inline-flex min-h-[48px] shrink-0 items-center gap-2 whitespace-nowrap bg-tomato px-6 text-sm font-bold text-cream"
                  >
                    <span>View syllabus</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Course View Modes: Grid (default), List, Compact, Table */}
      {viewMode === "compact" ? (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {filteredCourses.map((course, idx) => {
              const globalIdx = courses.findIndex((c) => c.id === course.id);
              const displayIndex = String((globalIdx >= 0 ? globalIdx : idx) + 1).padStart(
                2,
                "0"
              );
              const isActive = course.id === spotlightCourse?.id;
              const badgeTone =
                BADGE_PALETTES[(globalIdx >= 0 ? globalIdx : idx) % BADGE_PALETTES.length];

              return (
                <motion.div
                  key={course.id}
                  layout
                  whileHover={{ y: -2 }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                >
                  <Link
                    href={`/courses/${course.slug}`}
                    onMouseEnter={() => setSpotlightId(course.id)}
                    onFocus={() => setSpotlightId(course.id)}
                    onClick={() => sfx.tap()}
                    className={`group flex items-center justify-between gap-3 rounded-xl border-2 border-ink px-4 py-3 transition-shadow duration-200 ${
                      isActive
                        ? "bg-cream-soft shadow-[4px_4px_0_#2B1B17] ring-2 ring-tomato/30"
                        : "bg-cream-soft shadow-[2px_2px_0_#2B1B17] hover:shadow-[4px_4px_0_#2B1B17]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`mono-index grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-ink text-[11px] font-extrabold ${badgeTone}`}
                      >
                        {displayIndex}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base leading-tight text-ink sm:text-lg">
                          {course.title}
                        </h3>
                        <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">
                          {course.category}
                          {course.duration ? ` · ${course.duration}` : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink transition-colors duration-200 ${
                        isActive
                          ? "bg-tomato text-cream"
                          : "bg-cream text-ink group-hover:bg-mustard"
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-[18px] border-2 border-ink bg-mustard p-5 shadow-[5px_5px_0_#2B1B17] sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="font-display text-lg uppercase leading-tight text-ink sm:text-xl">
                Not sure which batch fits you?
              </p>
              <p className="mt-1 text-xs font-medium text-ink/85 sm:text-sm">
                Visit our Batala desk for a personalized course roadmap and batch timings.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link
                href="/contact"
                onClick={() => sfx.tap()}
                className="story-btn inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap bg-tomato px-5 text-sm font-bold text-cream"
              >
                <span>Ask desk</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/courses"
                onClick={() => sfx.tap()}
                className="story-btn inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap bg-cream-soft px-5 text-sm font-bold text-ink"
              >
                <span>All courses</span>
              </Link>
            </div>
          </div>
        </div>
      ) : viewMode === "table" ? (
        <div className="story-card overflow-hidden bg-cream-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-ink bg-teal text-xs font-extrabold uppercase tracking-wider text-cream">
                  <th className="w-16 px-4 py-3.5">#</th>
                  <th className="px-4 py-3.5">Course</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Duration</th>
                  <th className="px-4 py-3.5">Tuition</th>
                  <th className="px-4 py-3.5 text-right">Syllabus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/15">
                {filteredCourses.map((course, idx) => {
                  const globalIdx = courses.findIndex((c) => c.id === course.id);
                  const displayIndex = String((globalIdx >= 0 ? globalIdx : idx) + 1).padStart(
                    2,
                    "0"
                  );
                  const isActive = course.id === spotlightCourse?.id;
                  const badgeTone =
                    BADGE_PALETTES[(globalIdx >= 0 ? globalIdx : idx) % BADGE_PALETTES.length];

                  return (
                    <tr
                      key={course.id}
                      onMouseEnter={() => setSpotlightId(course.id)}
                      className={`transition-colors ${
                        isActive ? "bg-mustard/25" : "hover:bg-cream-deep/50"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <span
                          className={`mono-index inline-grid h-8 w-8 place-items-center rounded-lg border-2 border-ink text-[11px] font-extrabold ${badgeTone}`}
                        >
                          {displayIndex}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/courses/${course.slug}`}
                          onFocus={() => setSpotlightId(course.id)}
                          onClick={() => sfx.tap()}
                          className="font-display text-lg text-ink hover:text-tomato"
                        >
                          {course.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full border border-ink/40 bg-cream px-2.5 py-0.5 text-[11px] font-bold text-ink">
                          {course.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-muted">
                        {course.duration || "Flexible"}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-extrabold text-ink">
                        {course.fee_amount !== null
                          ? formatCurrency(course.fee_amount, course.fee_currency)
                          : "Ask batch fee"}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/courses/${course.slug}`}
                          onClick={() => sfx.tap()}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-ink bg-cream px-3 py-1.5 text-xs font-extrabold text-ink transition-colors hover:bg-tomato hover:text-cream"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink bg-mustard/80 px-5 py-4">
            <p className="text-xs font-bold text-ink sm:text-sm">
              Need help picking a course? Visit our Batala desk for a free roadmap.
            </p>
            <Link
              href="/contact"
              onClick={() => sfx.tap()}
              className="story-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap bg-tomato px-4 text-xs font-extrabold uppercase tracking-wide text-cream"
            >
              <span>Ask desk</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : viewMode === "list" ? (
        <div className="space-y-3">
          {filteredCourses.map((course, idx) => {
            const globalIdx = courses.findIndex((c) => c.id === course.id);
            const displayIndex = String((globalIdx >= 0 ? globalIdx : idx) + 1).padStart(
              2,
              "0"
            );
            const isActive = course.id === spotlightCourse?.id;
            const badgeTone =
              BADGE_PALETTES[(globalIdx >= 0 ? globalIdx : idx) % BADGE_PALETTES.length];

            return (
              <motion.div
                key={course.id}
                layout
                whileHover={{ x: 4 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              >
                <Link
                  href={`/courses/${course.slug}`}
                  onMouseEnter={() => setSpotlightId(course.id)}
                  onFocus={() => setSpotlightId(course.id)}
                  onClick={() => sfx.tap()}
                  className={`group flex flex-col gap-3 rounded-[16px] border-2 border-ink p-4 transition-shadow duration-200 sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-5 sm:py-4 ${
                    isActive
                      ? "bg-cream-soft shadow-[6px_6px_0_#2B1B17] ring-2 ring-tomato/30"
                      : "bg-cream-soft shadow-[3px_3px_0_#2B1B17] hover:shadow-[5px_5px_0_#2B1B17]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
                    <span
                      className={`mono-index grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-ink text-xs font-extrabold shadow-[2px_2px_0_#2B1B17] ${badgeTone}`}
                    >
                      {displayIndex}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl leading-tight text-ink sm:text-2xl">
                        {course.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-sm text-muted">
                        {course.short_description}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:justify-end">
                    <span className="rounded-full border border-ink/40 bg-cream px-2.5 py-0.5 text-[11px] font-bold text-ink">
                      {course.category}
                    </span>
                    {course.duration && (
                      <span className="inline-flex min-w-[84px] items-center gap-1 text-xs font-bold text-muted">
                        <Clock className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                        <span>{course.duration}</span>
                      </span>
                    )}
                    <span className="hidden min-w-[110px] text-right text-xs font-extrabold text-ink/85 md:inline">
                      {course.fee_amount !== null
                        ? formatCurrency(course.fee_amount, course.fee_currency)
                        : "Ask batch fee"}
                    </span>
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink transition-colors duration-200 ${
                        isActive
                          ? "bg-tomato text-cream"
                          : "bg-cream text-ink group-hover:bg-mustard"
                      }`}
                    >
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}

          {/* Full-Width Guidance Bar */}
          <div className="flex flex-col justify-between gap-4 rounded-[18px] border-2 border-ink bg-mustard p-6 shadow-[5px_5px_0_#2B1B17] sm:flex-row sm:items-center lg:p-7">
            <div className="min-w-0">
              <span className="font-script inline-block rounded-full border-2 border-ink bg-pink px-3 py-0.5 text-base font-bold text-ink shadow-[2px_2px_0_#2B1B17]">
                Free guidance
              </span>
              <h3 className="font-display mt-3 text-xl uppercase leading-tight text-ink sm:text-2xl">
                Not sure which batch fits you?
              </h3>
              <p className="mt-1.5 text-sm font-medium text-ink/85">
                Visit our Batala desk for a personalized course roadmap and batch timings.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link
                href="/contact"
                onClick={() => sfx.tap()}
                className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap bg-tomato px-5 text-sm font-bold text-cream"
              >
                <span>Ask desk</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href="/courses"
                onClick={() => sfx.tap()}
                className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap bg-cream-soft px-5 text-sm font-bold text-ink"
              >
                <span>All courses</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
      /* Balanced 3-Column Bento Grid — ZERO Empty Gap on Any Screen Size */
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course, idx) => {
          const globalIdx = courses.findIndex((c) => c.id === course.id);
          const displayIndex = String((globalIdx >= 0 ? globalIdx : idx) + 1).padStart(
            2,
            "0"
          );
          const isActive = course.id === spotlightCourse?.id;
          const badgeTone =
            BADGE_PALETTES[(globalIdx >= 0 ? globalIdx : idx) % BADGE_PALETTES.length];
          const topAccent =
            CARD_TOP_ACCENTS[(globalIdx >= 0 ? globalIdx : idx) % CARD_TOP_ACCENTS.length];

          return (
            <motion.div
              key={course.id}
              layout
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="flex"
            >
              <Link
                href={`/courses/${course.slug}`}
                onMouseEnter={() => setSpotlightId(course.id)}
                onFocus={() => setSpotlightId(course.id)}
                onClick={() => sfx.tap()}
                className={`group flex h-full w-full flex-col overflow-hidden rounded-[18px] border-2 border-ink transition-shadow duration-200 ${
                  isActive
                    ? "bg-cream-soft shadow-[6px_6px_0_#2B1B17] ring-2 ring-tomato/30"
                    : "bg-cream-soft shadow-[4px_4px_0_#2B1B17] hover:shadow-[6px_6px_0_#2B1B17]"
                }`}
              >
                {/* Top Meta Strip */}
                <div
                  className={`flex items-center justify-between gap-3 border-b-2 border-ink px-5 py-3.5 ${topAccent}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`mono-index grid h-9 w-9 shrink-0 place-items-center rounded-lg border-2 border-ink text-xs font-extrabold shadow-[2px_2px_0_#2B1B17] ${badgeTone}`}
                    >
                      {displayIndex}
                    </span>
                    <span className="rounded-full border border-ink/40 bg-cream px-2.5 py-0.5 text-[11px] font-bold text-ink">
                      {course.category}
                    </span>
                  </div>
                  {course.duration && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-ink/75">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>{course.duration}</span>
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl leading-tight text-ink sm:text-[22px]">
                    {course.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                    {course.short_description}
                  </p>

                  {/* Footer Pinned Cleanly */}
                  <div className="mt-auto flex items-center justify-between gap-3 border-t-2 border-ink/15 pt-4">
                    <span className="truncate text-xs font-bold text-ink/80">
                      {course.fee_amount !== null
                        ? formatCurrency(course.fee_amount, course.fee_currency)
                        : "Ask for batch fee"}
                    </span>
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink transition-colors duration-200 ${
                        isActive
                          ? "bg-tomato text-cream"
                          : "bg-cream text-ink group-hover:bg-mustard"
                      }`}
                    >
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}

        {/* Smart Gap-Free Guidance Card — automatically fills the remaining grid columns */}
        <div
          className={`flex flex-col justify-between gap-4 rounded-[18px] border-2 border-ink bg-mustard p-6 shadow-[5px_5px_0_#2B1B17] sm:flex-row sm:items-center lg:p-7 ${ctaColSpan} ${
            remainder === 2 ? "lg:flex-col lg:items-start" : ""
          }`}
        >
          <div className="min-w-0">
            <span className="font-script inline-block rounded-full border-2 border-ink bg-pink px-3 py-0.5 text-base font-bold text-ink shadow-[2px_2px_0_#2B1B17]">
              Free guidance
            </span>
            <h3 className="font-display mt-3 text-xl uppercase leading-tight text-ink sm:text-2xl">
              Not sure which batch fits you?
            </h3>
            <p className="mt-1.5 text-sm font-medium text-ink/85">
              Visit our Batala desk for a personalized course roadmap and batch timings.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              href="/contact"
              onClick={() => sfx.tap()}
              className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap bg-tomato px-5 text-sm font-bold text-cream"
            >
              <span>Ask desk</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href="/courses"
              onClick={() => sfx.tap()}
              className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap bg-cream-soft px-5 text-sm font-bold text-ink"
            >
              <span>All courses</span>
            </Link>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
