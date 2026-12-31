"use client";

import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";
import { FramedImage } from "@/components/FramedImage";
import { StaggerGroup } from "@/components/motion/MotionPrimitives";
import { formatCurrency } from "@/lib/utils";
import type { Course } from "@/types/db";

export function CourseLedger({ courses }: { courses: Course[] }) {
  const [activeId, setActiveId] = useState<string>(courses[0]?.id ?? "");
  const activeCourse =
    courses.find((c) => c.id === activeId) ?? courses[0] ?? null;

  if (courses.length === 0) {
    return (
      <div className="py-12 hairline-t hairline-b text-sm text-muted">
        New batches and course syllabi will be published here shortly. Call our
        desk for current program availability.
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
      {/* Left: Architectural Numbered Course Ledger */}
      <StaggerGroup className="divide-y divide-rule hairline-t hairline-b lg:col-span-7">
        {courses.map((course, idx) => {
          const isSelected = course.id === activeCourse?.id;
          return (
            <div
              key={course.id}
              data-stagger-item
              className={`group transition-colors ${
                isSelected ? "bg-paper/70" : "hover:bg-paper/40"
              }`}
            >
              <Link
                href={`/courses/${course.slug}`}
                onMouseEnter={() => setActiveId(course.id)}
                onFocus={() => setActiveId(course.id)}
                className="flex min-h-[78px] items-center justify-between gap-4 px-3 py-5 sm:px-5"
              >
                <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                  <span
                    className={`mono-index shrink-0 text-xs transition-colors ${
                      isSelected ? "text-accent font-medium" : "text-muted"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3
                      className={`font-display text-2xl transition-colors sm:text-3xl ${
                        isSelected
                          ? "italic text-primary"
                          : "text-ink group-hover:text-primary"
                      }`}
                    >
                      {course.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="mono-index text-[10px] uppercase text-muted">
                        {course.category}
                      </span>
                      {course.duration && (
                        <span className="mono-index text-[10px] uppercase text-muted">
                          · {course.duration}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted lg:hidden">
                      {course.short_description}
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  className={`h-5 w-5 shrink-0 transition-transform duration-300 ${
                    isSelected
                      ? "translate-x-0.5 -translate-y-0.5 text-accent"
                      : "text-muted group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                  }`}
                  aria-hidden="true"
                />
              </Link>
            </div>
          );
        })}
      </StaggerGroup>

      {/* Right: Live Sticky Editorial Synopsis Panel (Desktop) */}
      {activeCourse && (
        <aside className="hidden lg:sticky lg:top-28 lg:col-span-5 lg:block">
          <div className="border-l border-rule pl-8">
            {activeCourse.thumbnail_url && (
              <div className="mb-6">
                <FramedImage
                  src={activeCourse.thumbnail_url}
                  alt={activeCourse.title}
                  aspectClass="aspect-[16/10]"
                  targetRatio={16 / 10}
                  fit="auto"
                  sizes="(max-width: 1280px) 40vw, 480px"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <span className="mono-index text-[11px] uppercase text-accent">
                {activeCourse.category}
              </span>
              <span className="mono-index text-[11px] uppercase text-muted">
                {activeCourse.duration || "Flexible Batch"}
              </span>
            </div>

            <h3 className="display-section mt-3 text-primary">
              {activeCourse.title}
            </h3>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {activeCourse.full_description || activeCourse.short_description}
            </p>

            {activeCourse.highlights.length > 0 && (
              <ul className="mt-6 space-y-2.5 hairline-t pt-5">
                {activeCourse.highlights.slice(0, 3).map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-ink"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-7 flex items-center justify-between gap-4 hairline-t pt-5">
              <div>
                <p className="mono-index text-[10px] uppercase text-muted">
                  Tuition
                </p>
                <p className="mt-0.5 text-sm font-semibold text-primary">
                  {activeCourse.fee_amount !== null
                    ? formatCurrency(
                        activeCourse.fee_amount,
                        activeCourse.fee_currency
                      )
                    : activeCourse.fee_note || "Contact for fee"}
                </p>
              </div>
              <Link
                href={`/courses/${activeCourse.slug}`}
                className="inline-flex min-h-[46px] items-center gap-2 bg-primary px-5 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent"
              >
                <span>View Syllabus</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
