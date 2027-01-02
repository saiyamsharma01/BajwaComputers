import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Search } from "lucide-react";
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

function bentoSpan(idx: number, total: number): string {
  if (total < 6) return "md:col-span-4 lg:col-span-4";
  if (idx === 0) return "md:col-span-8 lg:col-span-7";
  if (idx === 1) return "md:col-span-4 lg:col-span-5";
  if (idx >= 2 && idx <= 4) return "md:col-span-4 lg:col-span-4";
  return "md:col-span-4 lg:col-span-3";
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const allCourses = await getCourses(false);
  const categories = Array.from(
    new Set(allCourses.map((c) => c.category).filter(Boolean))
  );
  const query = q?.trim().toLowerCase() ?? "";

  const filtered = allCourses.filter((c) => {
    const catOk =
      !category || c.category.toLowerCase() === category.toLowerCase();
    const qOk =
      !query ||
      c.title.toLowerCase().includes(query) ||
      c.short_description.toLowerCase().includes(query) ||
      c.category.toLowerCase().includes(query);
    return catOk && qOk;
  });

  const showBento = !category && !query;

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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {categories.length > 0 && (
            <nav
              aria-label="Filter courses by category"
              className="flex flex-wrap gap-2"
            >
              <Link
                href={query ? `/courses?q=${encodeURIComponent(q!)}` : "/courses"}
                className={`mono-index min-h-[40px] inline-flex items-center px-4 text-[11px] uppercase transition-colors ${
                  !category
                    ? "bg-accent text-white"
                    : "border border-white/25 text-slate-200 hover:border-white hover:text-white"
                }`}
              >
                All ({allCourses.length})
              </Link>
              {categories.map((cat) => {
                const active = category?.toLowerCase() === cat.toLowerCase();
                const href = query
                  ? `/courses?category=${encodeURIComponent(cat)}&q=${encodeURIComponent(q!)}`
                  : `/courses?category=${encodeURIComponent(cat)}`;
                return (
                  <Link
                    key={cat}
                    href={href}
                    className={`mono-index min-h-[40px] inline-flex items-center px-4 text-[11px] uppercase transition-colors ${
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

          <search className="w-full md:w-72">
            <form action="/courses" method="GET" className="flex">
              {category && (
                <input type="hidden" name="category" value={category} />
              )}
              <input
                type="search"
                name="q"
                defaultValue={q || ""}
                placeholder="Search DCA, Python, Typing..."
                aria-label="Search courses"
                className="min-h-[44px] w-full border border-white/25 bg-white/10 px-3.5 text-base text-white placeholder:text-slate-300 focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search courses"
                className="grid min-h-[44px] w-12 shrink-0 place-items-center bg-accent text-white hover:bg-accent-hover"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </search>
        </div>
      </EditorialPageHeader>

      <section className="bg-milk">
        <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 md:py-20 lg:px-10">
          {filtered.length === 0 ? (
            <div className="py-14 text-center hairline-t hairline-b">
              <p className="font-display text-2xl text-primary">
                No courses matched &ldquo;{q || category}&rdquo;
              </p>
              <Link
                href="/courses"
                className="mt-4 inline-flex min-h-[44px] items-center bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt"
              >
                View All Courses
              </Link>
            </div>
          ) : showBento ? (
            <StaggerGroup className="grid grid-cols-1 gap-4 md:grid-cols-8 lg:grid-cols-12">
              {filtered.map((course, idx) => {
                const isFlagship = idx === 0;
                const isSecondaryLead = idx === 1;
                return (
                  <article
                    key={course.id}
                    data-stagger-item
                    className={`group flex flex-col justify-between border transition-all duration-300 hover:-translate-y-1 ${bentoSpan(
                      idx,
                      filtered.length
                    )} ${
                      isFlagship
                        ? "border-brandy bg-brandy text-milk hover:border-brandy-deep"
                        : isSecondaryLead
                        ? "border-latte bg-custard text-espresso hover:border-brandy"
                        : "border-latte bg-milk text-espresso hover:border-brandy hover:bg-custard/40"
                    }`}
                  >
                    <Link
                      href={`/courses/${course.slug}`}
                      className="flex h-full flex-col justify-between p-6 sm:p-7"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`mono-index text-[10px] uppercase ${
                              isFlagship ? "text-amber-300" : "text-accent"
                            }`}
                          >
                            0{idx + 1} · {course.category}
                          </span>
                          {course.duration && (
                            <span
                              className={`mono-index text-[10px] uppercase ${
                                isFlagship ? "text-slate-300" : "text-muted"
                              }`}
                            >
                              {course.duration}
                            </span>
                          )}
                        </div>

                        <h2
                          className={`font-display mt-5 leading-[1.08] ${
                            isFlagship
                              ? "text-4xl text-white sm:text-5xl"
                              : isSecondaryLead
                              ? "text-3xl text-primary sm:text-4xl"
                              : "text-2xl text-primary"
                          }`}
                        >
                          {course.title}
                        </h2>

                        <p
                          className={`mt-3 text-sm leading-relaxed ${
                            isFlagship ? "max-w-lg text-slate-200" : "text-muted"
                          }`}
                        >
                          {course.short_description}
                        </p>

                        {(isFlagship || isSecondaryLead) &&
                          course.highlights.length > 0 && (
                            <ul className="mt-5 space-y-1.5">
                              {course.highlights.slice(0, 3).map((item, i) => (
                                <li
                                  key={i}
                                  className={`flex items-start gap-2 text-xs ${
                                    isFlagship ? "text-slate-200" : "text-ink/80"
                                  }`}
                                >
                                  <Check
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                                    aria-hidden="true"
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                      </div>

                      <div
                        className={`mt-7 flex items-center justify-between gap-3 pt-4 ${
                          isFlagship ? "border-t border-white/15" : "hairline-t"
                        }`}
                      >
                        <span
                          className={`mono-index text-[11px] font-medium ${
                            isFlagship ? "text-amber-300" : "text-primary"
                          }`}
                        >
                          {course.fee_amount !== null
                            ? formatCurrency(course.fee_amount, course.fee_currency)
                            : "View Syllabus & Fee"}
                        </span>
                        <span
                          className={`grid h-10 w-10 shrink-0 place-items-center transition-colors ${
                            isFlagship
                              ? "bg-accent text-white group-hover:bg-white group-hover:text-primary"
                              : "border border-rule text-primary group-hover:border-primary group-hover:bg-primary group-hover:text-white"
                          }`}
                        >
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </StaggerGroup>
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
                          ? formatCurrency(course.fee_amount, course.fee_currency)
                          : "Enquire"}
                      </span>
                      <span className="grid h-11 w-11 shrink-0 place-items-center border border-rule text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white">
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
