import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { ClipWipeReveal, MagneticWrap } from "@/components/motion/CinemaMotion";
import { PublicShell } from "@/components/PublicShell";
import { getCourseBySlug, getSiteSettings } from "@/lib/db/queries";
import { safeJsonLd } from "@/lib/security/http";
import { formatCurrency, formatTelUrl, formatWhatsAppUrl } from "@/lib/utils";

export const revalidate = 300;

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
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <section className="grain-surface bg-brandy text-milk">
        <div className="relative mx-auto max-w-[1440px] px-4 pb-14 pt-10 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 hairline-b-dark">
            <Link
              href="/courses"
              className="editorial-link text-sm font-medium text-custard/90 hover:text-milk"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All courses</span>
            </Link>
            <span className="mono-index text-xs text-flamingo">
              {course.category}
            </span>
          </div>

          <ClipWipeReveal className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h1 className="display-hero text-milk">{course.title}</h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-milk/90 sm:text-lg">
                {course.short_description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-6 hairline-t-dark lg:col-span-4 lg:border-l lg:border-t-0 lg:border-milk/20 lg:pl-8 lg:pt-0">
              <div>
                <p className="text-xs font-medium text-custard/80">Duration</p>
                <p className="mt-1 font-display text-2xl text-milk">
                  {course.duration || "Flexible"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-custard/80">Fee</p>
                <p className="mt-1 text-sm font-semibold text-custard">
                  {course.fee_amount !== null
                    ? formatCurrency(course.fee_amount, course.fee_currency)
                    : course.fee_note || "Contact desk"}
                </p>
              </div>
            </div>
          </ClipWipeReveal>
        </div>
      </section>

      <section className="bg-milk">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-14 lg:col-span-7">
              {course.thumbnail_url && (
                <div className="relative aspect-[16/9] overflow-hidden bg-paper">
                  <Image
                    src={course.thumbnail_url}
                    alt={course.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                    priority
                    fetchPriority="high"
                  />
                </div>
              )}

              <div>
                <span className="mono-index text-[11px] uppercase text-accent">
                  Overview
                </span>
                <p className="mt-4 text-base leading-relaxed text-ink/85">
                  {course.full_description || course.short_description}
                </p>
              </div>

              {course.highlights.length > 0 && (
                <div>
                  <span className="mono-index text-[11px] uppercase text-accent">
                    Highlights
                  </span>
                  <ul className="mt-4 divide-y divide-rule hairline-t hairline-b">
                    {course.highlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-center gap-3 py-3.5 text-sm font-medium text-ink"
                      >
                        <Check
                          className="h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <span className="mono-index text-[11px] uppercase text-accent">
                  Module Syllabus
                </span>
                <h2 className="display-section mt-2 text-primary">
                  What you will practice
                </h2>

                {course.syllabus.length === 0 ? (
                  <p className="mt-5 py-6 hairline-t hairline-b text-sm text-muted">
                    Detailed syllabus modules are shared upon enquiry.
                  </p>
                ) : (
                  <div className="mt-6 divide-y divide-rule hairline-t hairline-b">
                    {course.syllabus.map((mod, idx) => (
                      <details key={idx} open={idx === 0} className="group py-5">
                        <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                          <span className="flex items-baseline gap-4">
                            <span className="mono-index text-xs text-accent">
                              0{idx + 1}
                            </span>
                            <span className="font-display text-2xl text-primary">
                              {mod.title}
                            </span>
                          </span>
                          <span className="mono-index text-xs text-muted group-open:text-accent">
                            {mod.topics.length} topics
                          </span>
                        </summary>
                        <ul className="mt-4 space-y-2 pl-8 text-sm text-muted">
                          {mod.topics.map((topic, tIdx) => (
                            <li key={tIdx} className="flex items-start gap-2.5">
                              <span
                                className="mt-2 h-1 w-1 shrink-0 bg-accent"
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
              <div className="sticky top-28 bg-paper p-6 hairline-t sm:p-8">
                <EnquiryForm
                  sourceType="course"
                  courseId={course.id}
                  defaultSubject={`Enquiry: ${course.title}`}
                  heading={`Enquire about ${course.title}`}
                  submitLabel="Request Batch Details"
                />

                {(waHref || telHref) && (
                  <div className="mt-6 flex flex-wrap gap-3 pt-5 hairline-t">
                    {waHref && (
                      <MagneticWrap className="flex-1">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm bg-brandy px-4 text-sm font-semibold text-milk hover:bg-brandy-deep"
                        >
                          <span>WhatsApp</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </MagneticWrap>
                    )}
                    {telHref && (
                      <MagneticWrap className="flex-1">
                        <a
                          href={telHref}
                          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm border border-brandy px-4 text-sm font-semibold text-brandy hover:bg-brandy hover:text-milk"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Call</span>
                        </a>
                      </MagneticWrap>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
