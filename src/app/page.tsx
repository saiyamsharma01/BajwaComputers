import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  GraduationCap,
  Phone,
  Star,
} from "lucide-react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { HeroCarousel } from "@/components/HeroCarousel";
import { PublicShell } from "@/components/PublicShell";
import {
  getCourses,
  getGalleryItems,
  getHeroSliders,
  getHighlights,
  getPublishedReviews,
  getSiteSettings,
} from "@/lib/db/queries";
import {
  formatCurrency,
  formatTelUrl,
  formatWhatsAppUrl,
  safeHref,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      absolute: `${settings.brand_name}${settings.tagline ? ` — ${settings.tagline}` : ""}`,
    },
    description:
      settings.seo_defaults?.default_description || settings.tagline || undefined,
  };
}

export default async function HomePage() {
  const [settings, sliders, highlights, courses, reviews, gallery] =
    await Promise.all([
      getSiteSettings(),
      getHeroSliders(),
      getHighlights(),
      getCourses(true),
      getPublishedReviews(6),
      getGalleryItems(8),
    ]);

  const home = settings.home_content;
  const whyItems = highlights.filter((h) => h.section_type === "why_choose_us");
  const projects = highlights.filter((h) => h.section_type === "project");
  const stats = highlights.filter((h) => h.section_type === "stat");
  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to know about upcoming batches.`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: settings.brand_name,
    url: settings.domain_url || undefined,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    address: settings.address
      ? { "@type": "PostalAddress", streetAddress: settings.address }
      : undefined,
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <HeroCarousel sliders={sliders} homeContent={home} settings={settings} />

      {/* Optional DB-driven Stats strip */}
      {stats.length > 0 && (
        <section className="border-b border-slate-200 bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
            {stats.map((stat) => (
              <div key={stat.id} className="text-center">
                <p className="font-serif text-4xl text-primary">{stat.title}</p>
                <p className="mt-1 text-sm font-medium text-slate-600">
                  {stat.subtitle || stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* About Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
              {home.about_eyebrow || "About"}
            </p>
            <h2 className="mt-3 text-balance font-serif text-3xl text-primary sm:text-4xl">
              {home.about_heading || settings.brand_name}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              {home.about_body || settings.about_content?.story_body}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                <span>Read Our Story</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 px-5 text-sm font-semibold text-ink transition-colors hover:bg-slate-50"
              >
                Visit the Institute
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-surface p-6 sm:p-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary">
                Institute Details
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                {settings.address && (
                  <div>
                    <dt className="font-semibold text-ink">Location</dt>
                    <dd className="mt-0.5 text-slate-600">{settings.address}</dd>
                  </div>
                )}
                {settings.working_hours && (
                  <div>
                    <dt className="font-semibold text-ink">Timings</dt>
                    <dd className="mt-0.5 text-slate-600">
                      {settings.working_hours}
                    </dd>
                  </div>
                )}
                {settings.phone && (
                  <div>
                    <dt className="font-semibold text-ink">Phone</dt>
                    <dd className="mt-0.5">
                      {telHref ? (
                        <a
                          href={telHref}
                          className="font-medium text-primary hover:underline"
                        >
                          {settings.phone}
                        </a>
                      ) : (
                        <span className="text-slate-600">{settings.phone}</span>
                      )}
                    </dd>
                  </div>
                )}
                {settings.email && (
                  <div>
                    <dt className="font-semibold text-ink">Email</dt>
                    <dd className="mt-0.5">
                      <a
                        href={`mailto:${settings.email}`}
                        className="font-medium text-primary hover:underline"
                      >
                        {settings.email}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      {whyItems.length > 0 && (
        <section className="border-y border-slate-200 bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
                Why Choose Us
              </p>
              <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
                {home.why_heading || "Built for practical learning"}
              </h2>
              {home.why_subtitle && (
                <p className="mt-3 text-base text-slate-600">
                  {home.why_subtitle}
                </p>
              )}
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {whyItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md"
                >
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/8 text-primary">
                    <DynamicIcon name={item.icon_name} className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Courses Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
              Courses
            </p>
            <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
              {home.courses_heading || "Training Programs"}
            </h2>
            {home.courses_subtitle && (
              <p className="mt-3 text-base text-slate-600">
                {home.courses_subtitle}
              </p>
            )}
          </div>
          <Link
            href="/courses"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent"
          >
            <span>View all courses</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-surface p-10 text-center">
            <GraduationCap
              className="mx-auto h-10 w-10 text-slate-400"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-slate-600">
              Course catalog will appear here once published from the admin panel.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <article
                key={course.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative h-44 bg-gradient-to-br from-primary to-primary-hover">
                  {course.thumbnail_url ? (
                    <Image
                      src={course.thumbnail_url}
                      alt={course.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="bg-grid-pattern flex h-full flex-col justify-between p-5 text-white">
                      <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                        {course.category}
                      </span>
                      <GraduationCap
                        className="h-9 w-9 text-amber-300/90"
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
                  <h3 className="mt-2.5 text-xl font-bold text-ink group-hover:text-primary">
                    <Link href={`/courses/${course.slug}`}>{course.title}</Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {course.short_description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-sm font-semibold text-primary">
                      {course.fee_amount !== null
                        ? formatCurrency(course.fee_amount, course.fee_currency)
                        : course.fee_note || "Enquire for fee"}
                    </span>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-accent"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Projects Section (shown whenever projects are added in Admin) */}
      <section className="border-t border-slate-200 bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
              Projects
            </p>
            <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
              {home.projects_heading || "Practical Work & Projects"}
            </h2>
            {home.projects_subtitle && (
              <p className="mt-3 text-base text-slate-600">
                {home.projects_subtitle}
              </p>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
              No student projects have been published yet. Add project highlights
              under <strong>Admin → Highlights</strong> to showcase real learner work.
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const link = safeHref(project.link_url);
                return (
                  <article
                    key={project.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    {project.image_url && (
                      <div className="relative h-48 bg-slate-100">
                        <Image
                          src={project.image_url}
                          alt={project.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      {project.subtitle && (
                        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {project.subtitle}
                        </p>
                      )}
                      <h3 className="mt-1.5 text-lg font-bold text-ink">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600">
                        {project.description}
                      </p>
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                        >
                          <span>View Project</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Verified Student Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
            Testimonials
          </p>
          <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
            {home.reviews_heading || "Student Reviews"}
          </h2>
          {home.reviews_subtitle && (
            <p className="mt-3 text-base text-slate-600">
              {home.reviews_subtitle}
            </p>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-surface p-8 text-sm text-slate-600">
            No verified reviews have been published yet. Only real student reviews
            approved in <strong>Admin → Reviews</strong> are displayed here.
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <figure
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div
                    className="flex items-center gap-0.5 text-amber-500"
                    aria-label={`Rated ${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                    &ldquo;{review.comment}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  {review.photo_url && (
                    <Image
                      src={review.photo_url}
                      alt={review.student_name}
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                      loading="lazy"
                    />
                  )}
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {review.student_name}
                    </p>
                    {review.course_label && (
                      <p className="text-xs text-slate-500">
                        {review.course_label}
                      </p>
                    )}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Gallery Section */}
      <section className="border-t border-slate-200 bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent">
              Gallery
            </p>
            <h2 className="mt-3 font-serif text-3xl text-primary sm:text-4xl">
              {home.gallery_heading || "Campus Gallery"}
            </h2>
            {home.gallery_subtitle && (
              <p className="mt-3 text-base text-slate-600">
                {home.gallery_subtitle}
              </p>
            )}
          </div>

          {gallery.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
              Campus photos will appear here as soon as images are uploaded via{" "}
              <strong>Admin → Gallery</strong>.
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {gallery.map((item) => (
                <figure
                  key={item.id}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <Image
                      src={item.image_url}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <figcaption className="px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    {item.album && (
                      <p className="text-xs text-slate-500">{item.album}</p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact Strip */}
      <section className="bg-primary text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl text-white sm:text-4xl">
              {home.contact_strip_heading || "Ready to start learning?"}
            </h2>
            <p className="mt-2.5 text-base text-slate-200">
              {home.contact_strip_body ||
                "Contact us for upcoming batch timings, fee structure, or guidance."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-primary transition-colors hover:bg-slate-100"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call {settings.phone}</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center rounded-lg bg-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                WhatsApp Us
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-white/25 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <span>Enquiry Form</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
