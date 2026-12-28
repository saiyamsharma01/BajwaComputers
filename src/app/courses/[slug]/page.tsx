import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  IndianRupee,
  Phone,
} from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PublicShell } from "@/components/PublicShell";
import { getCourseBySlug, getSiteSettings } from "@/lib/db/queries";
import {
  formatCurrency,
  formatTelUrl,
  formatWhatsAppUrl,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Course Not Found" };
  return {
    title: course.seo_title || course.title,
    description: course.seo_description || course.short_description,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, settings] = await Promise.all([
    getCourseBySlug(slug),
    getSiteSettings(),
  ]);

  if (!course) notFound();

  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to enquire about the ${course.title} course.`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.short_description,
    provider: {
      "@type": "EducationalOrganization",
      name: settings.brand_name,
    },
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="bg-primary text-white">
        <div className="bg-grid-pattern">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-16 lg:px-8">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All Courses</span>
            </Link>

            <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8">
                <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-200">
                  {course.category}
                </span>
                <h1 className="mt-4 font-serif text-4xl text-white sm:text-5xl">
                  {course.title}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  {course.short_description}
                </p>

                <div className="mt-6 flex flex-wrap gap-4 text-sm">
                  {course.duration && (
                    <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5">
                      <Clock className="h-4 w-4 text-amber-300" aria-hidden="true" />
                      <span>
                        <strong className="font-semibold">Duration:</strong>{" "}
                        {course.duration}
                      </span>
                    </div>
                  )}
                  <div className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5">
                    <IndianRupee
                      className="h-4 w-4 text-amber-300"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold">Fee:</strong>{" "}
                      {course.fee_amount !== null
                        ? formatCurrency(course.fee_amount, course.fee_currency)
                        : course.fee_note || "Contact for fee"}
                    </span>
                  </div>
                </div>
              </div>

              {course.thumbnail_url && (
                <div className="relative h-56 overflow-hidden rounded-2xl border border-white/15 lg:col-span-4 lg:h-64">
                  <Image
                    src={course.thumbnail_url}
                    alt={course.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                    priority
                    fetchPriority="high"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-7">
            <div>
              <h2 className="font-serif text-3xl text-primary">
                Program Overview
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {course.full_description || course.short_description}
              </p>
            </div>

            {course.highlights.length > 0 && (
              <div>
                <h2 className="font-serif text-2xl text-primary">
                  Key Highlights
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {course.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-surface p-4 text-sm font-medium text-ink"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h2 className="font-serif text-3xl text-primary">
                Course Syllabus
              </h2>
              {course.syllabus.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-surface p-6 text-sm text-slate-600">
                  Detailed syllabus modules can be requested via the enquiry form.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {course.syllabus.map((mod, idx) => (
                    <details
                      key={idx}
                      open={idx === 0}
                      className="group overflow-hidden rounded-xl border border-slate-200 bg-white"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-ink hover:bg-slate-50">
                        <span>
                          <span className="mr-2 text-xs font-bold uppercase tracking-wider text-accent">
                            {mod.module}
                          </span>
                          {mod.title}
                        </span>
                        <span className="text-xs text-slate-400 group-open:rotate-180">
                          ▼
                        </span>
                      </summary>
                      <ul className="space-y-2 border-t border-slate-100 bg-surface/60 px-6 py-4 text-sm text-slate-700">
                        {mod.topics.map((topic, tIdx) => (
                          <li key={tIdx} className="flex items-start gap-2">
                            <span
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                              aria-hidden="true"
                            />
                            <span>{topic}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside id="enquire" className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
              <EnquiryForm
                sourceType="course"
                courseId={course.id}
                defaultSubject={`Enquiry: ${course.title}`}
                heading={`Enquire about ${course.title}`}
                submitLabel="Request Batch Details"
              />

              {(waHref || telHref) && (
                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5">
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      WhatsApp
                    </a>
                  )}
                  {telHref && (
                    <a
                      href={telHref}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>Call</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </PublicShell>
  );
}
