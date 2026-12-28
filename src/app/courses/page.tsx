import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, GraduationCap } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { getCourses, getSiteSettings } from "@/lib/db/queries";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Courses",
    description: `Explore practical computer training programs offered by ${settings.brand_name}.`,
  };
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allCourses = await getCourses(false);
  const categories = Array.from(
    new Set(allCourses.map((c) => c.category).filter(Boolean))
  );
  const filtered = category
    ? allCourses.filter(
        (c) => c.category.toLowerCase() === category.toLowerCase()
      )
    : allCourses;

  return (
    <PublicShell>
      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Training Programs
            </p>
            <h1 className="mt-3 font-serif text-4xl text-white sm:text-5xl">
              Courses &amp; Services
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-200 sm:text-lg">
              Select any program to review its duration, fee information, complete
              syllabus, and batch enquiry form.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        {categories.length > 0 && (
          <nav
            aria-label="Filter courses by category"
            className="mb-8 flex flex-wrap gap-2"
          >
            <Link
              href="/courses"
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                !category
                  ? "bg-primary text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              All ({allCourses.length})
            </Link>
            {categories.map((cat) => {
              const active = category?.toLowerCase() === cat.toLowerCase();
              return (
                <Link
                  key={cat}
                  href={`/courses?category=${encodeURIComponent(cat)}`}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </nav>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-surface p-12 text-center">
            <GraduationCap
              className="mx-auto h-10 w-10 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-3 text-base font-semibold text-ink">
              No courses found
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Try another category or publish new courses in the admin panel.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative h-48 bg-gradient-to-br from-primary to-primary-hover">
                  {course.thumbnail_url ? (
                    <Image
                      src={course.thumbnail_url}
                      alt={course.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="bg-grid-pattern flex h-full flex-col justify-between p-5 text-white">
                      <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                        {course.category}
                      </span>
                      <GraduationCap
                        className="h-10 w-10 text-amber-300"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold uppercase tracking-wide text-accent">
                      {course.category}
                    </span>
                    {course.duration && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {course.duration}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2.5 text-xl font-bold text-ink group-hover:text-primary">
                    <Link href={`/courses/${course.slug}`}>{course.title}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {course.short_description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-sm font-semibold text-primary">
                      {course.fee_amount !== null
                        ? formatCurrency(course.fee_amount, course.fee_currency)
                        : course.fee_note || "Contact for fee"}
                    </span>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3.5 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
                    >
                      <span>View Syllabus</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}
