import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EditorialPageHeader } from "@/components/EditorialPageHeader";
import { StaggerGroup } from "@/components/motion/MotionPrimitives";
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
      <EditorialPageHeader
        index="02"
        kicker="Training Catalog"
        title="Courses &"
        italicWord="Programs"
        subtitle="Select any program to review its duration, fee information, full module syllabus, and batch enquiry desk."
        tone="ink"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Courses" }]}
      >
        {categories.length > 0 && (
          <nav
            aria-label="Filter courses by category"
            className="flex flex-wrap gap-2"
          >
            <Link
              href="/courses"
              className={`mono-index px-4 py-2 text-[11px] uppercase transition-colors ${
                !category
                  ? "bg-accent text-white"
                  : "border border-white/25 text-slate-200 hover:border-white hover:text-white"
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
                  className={`mono-index px-4 py-2 text-[11px] uppercase transition-colors ${
                    active
                      ? "bg-accent text-white"
                      : "border border-white/25 text-slate-200 hover:border-white hover:text-white"
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </nav>
        )}
      </EditorialPageHeader>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          {filtered.length === 0 ? (
            <p className="py-12 hairline-t hairline-b text-sm text-muted">
              No courses matched this category.
            </p>
          ) : (
            <StaggerGroup className="divide-y divide-rule hairline-t hairline-b">
              {filtered.map((course, idx) => (
                <article
                  key={course.id}
                  data-stagger-item
                  className="group transition-colors hover:bg-paper/60"
                >
                  <Link
                    href={`/courses/${course.slug}`}
                    className="grid gap-4 px-2 py-8 sm:grid-cols-12 sm:items-center sm:px-4"
                  >
                    <span className="mono-index text-xs text-accent sm:col-span-1">
                      0{idx + 1}
                    </span>

                    <div className="sm:col-span-4">
                      <h2 className="font-display text-3xl text-primary group-hover:italic">
                        {course.title}
                      </h2>
                      <p className="mono-index mt-1 text-[10px] uppercase text-muted">
                        {course.category}
                        {course.duration ? ` · ${course.duration}` : ""}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-muted sm:col-span-4">
                      {course.short_description}
                    </p>

                    <div className="flex items-center justify-between gap-4 sm:col-span-3 sm:justify-end">
                      <span className="mono-index text-[11px] font-medium text-primary">
                        {course.fee_amount !== null
                          ? formatCurrency(
                              course.fee_amount,
                              course.fee_currency
                            )
                          : "Enquire"}
                      </span>
                      <span className="grid h-10 w-10 shrink-0 place-items-center border border-rule text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </StaggerGroup>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
