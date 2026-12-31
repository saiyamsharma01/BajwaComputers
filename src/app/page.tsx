import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";
import { CenterGalleryStrip } from "@/components/CenterGalleryStrip";
import { CourseLedger } from "@/components/CourseLedger";
import { DynamicIcon } from "@/components/DynamicIcon";
import { HeroCarousel } from "@/components/HeroCarousel";
import {
  EditorialReveal,
  StaggerGroup,
} from "@/components/motion/MotionPrimitives";
import {
  CountUpStat,
  WordScrollHighlight,
} from "@/components/motion/StoryMotion";
import { PublicShell } from "@/components/PublicShell";
import { ReviewShowcase } from "@/components/ReviewShowcase";
import { ServiceCatalogClient } from "@/components/ServiceCatalogClient";
import { ServicesTicker } from "@/components/ServicesTicker";
import {
  getCourses,
  getGalleryItems,
  getHeroSliders,
  getHighlights,
  getPublishedReviews,
  getSiteSettings,
} from "@/lib/db/queries";
import { SERVICE_FALLBACK_ITEMS } from "@/lib/db/service-fallback";
import { safeJsonLd } from "@/lib/security/http";
import { formatTelUrl, formatWhatsAppUrl } from "@/lib/utils";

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
      getGalleryItems(6),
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

  const tickerItems = [
    ...courses.map((c) => c.title.split(" (")[0]),
    ...projects.slice(0, 10).map((p) => p.title),
  ];

  const sameAs = Object.values(settings.socials ?? {}).filter(
    (u): u is string => typeof u === "string" && u.startsWith("https://")
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: settings.brand_name,
    url: settings.domain_url || undefined,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    openingHours: settings.working_hours || undefined,
    areaServed: "Batala, Punjab, India",
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    address: settings.address
      ? {
          "@type": "PostalAddress",
          streetAddress: settings.address,
          addressLocality: "Batala",
          addressRegion: "Punjab",
          postalCode: "143505",
          addressCountry: "IN",
        }
      : undefined,
  };

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* 00 — Flagship Full-Bleed Editorial Hero */}
      <HeroCarousel sliders={sliders} homeContent={home} settings={settings} />

      {/* Smooth Continuous Capabilities Ticker (pauses on hover & reduced motion) */}
      <ServicesTicker items={tickerItems} />

      {/* Optional DB-driven Stats strip */}
      {stats.length > 0 && (
        <section className="bg-paper-soft hairline-b">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-rule px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {stats.map((stat) => (
              <div key={stat.id} className="px-4 py-8 text-center">
                <p className="font-display text-4xl text-primary sm:text-5xl">
                  <CountUpStat raw={stat.title} />
                </p>
                <p className="mono-index mt-1 text-[10px] uppercase text-muted">
                  {stat.subtitle || stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 01 — Editorial Manifesto / About Band (Warm Paper) */}
      <section className="bg-paper">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="mono-index text-xs font-medium text-accent">
                  01
                </span>
                <span className="mono-index text-[11px] uppercase text-muted">
                  About the Institute
                </span>
              </div>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
                {settings.address}
              </p>
            </div>

            <EditorialReveal className="lg:col-span-8">
              <h2 className="display-section text-primary">
                {home.about_heading || settings.brand_name}
              </h2>
              <WordScrollHighlight
                text={home.about_body || settings.about_content?.story_body || ""}
                className="mt-6 max-w-2xl text-base leading-relaxed text-ink/90 sm:text-lg"
              />

              <div className="mt-10 grid gap-6 pt-7 hairline-t sm:grid-cols-3">
                <div>
                  <p className="mono-index text-[10px] uppercase text-muted">
                    Hours
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {settings.working_hours || "Mon – Sat"}
                  </p>
                </div>
                <div>
                  <p className="mono-index text-[10px] uppercase text-muted">
                    Direct Line
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {telHref ? (
                      <a href={telHref} className="editorial-link">
                        {settings.phone}
                      </a>
                    ) : (
                      settings.phone
                    )}
                  </p>
                </div>
                <div>
                  <p className="mono-index text-[10px] uppercase text-muted">
                    Email
                  </p>
                  <p className="mt-1 text-sm font-medium text-primary">
                    <a
                      href={`mailto:${settings.email}`}
                      className="editorial-link"
                    >
                      {settings.email}
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  href="/about"
                  className="editorial-link text-sm font-semibold text-primary hover:text-accent"
                >
                  <span>Read Our Philosophy &amp; Smart Lab+ Method</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="editorial-link text-sm font-semibold text-muted hover:text-primary"
                >
                  <span>Visit the Center</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* 02 — Interactive Numbered Course Ledger (Crisp White) */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="mono-index text-xs font-medium text-accent">
                  02
                </span>
                <span className="mono-index text-[11px] uppercase text-muted">
                  Curriculum Index
                </span>
              </div>
              <h2 className="display-section mt-3 text-primary">
                {home.courses_heading || "Training Programs"}
              </h2>
            </div>
            <Link
              href="/courses"
              className="editorial-link mono-index shrink-0 text-[11px] uppercase text-primary hover:text-accent"
            >
              <span>Full Catalog</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <CourseLedger courses={courses} />
        </div>
      </section>

      {/* 03 — Asymmetric Smart Lab+ Bento with Sticky Storytelling Column */}
      {whyItems.length > 0 && (
        <section className="bg-primary text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:sticky lg:top-28 lg:col-span-4">
                <div className="flex items-center gap-3">
                  <span className="mono-index text-xs font-medium text-amber-300">
                    03
                  </span>
                  <span className="mono-index text-[11px] uppercase text-slate-300">
                    Approach &amp; Trust
                  </span>
                </div>
                <h2 className="display-section mt-3 text-white">
                  {home.why_heading || "Why Choose Us"}
                </h2>
                {home.why_subtitle && (
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {home.why_subtitle}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap gap-2.5 pt-6 hairline-t-dark">
                  <Link
                    href="/check-result"
                    className="tap-press mono-index inline-flex min-h-[42px] items-center gap-1.5 border border-white/25 px-4 text-[10px] uppercase text-white transition-colors hover:border-amber-300 hover:text-amber-300"
                  >
                    <span>Check Result</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/verify-employee"
                    className="tap-press mono-index inline-flex min-h-[42px] items-center gap-1.5 border border-white/25 px-4 text-[10px] uppercase text-white transition-colors hover:border-amber-300 hover:text-amber-300"
                  >
                    <span>Verify Staff</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
                {whyItems.map((item, idx) => (
                  <article
                    key={item.id}
                    data-stagger-item
                    className={`border border-white/12 p-7 transition-colors hover:border-amber-400/50 ${
                      idx === 0
                        ? "bg-cobalt/45 sm:col-span-2"
                        : "bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-amber-300">
                      <DynamicIcon name={item.icon_name} className="h-5 w-5" />
                      <span className="mono-index text-[11px] text-slate-300">
                        0{idx + 1} · {item.subtitle || "Pillar"}
                      </span>
                    </div>
                    <h3
                      className={`font-display mt-6 text-white ${
                        idx === 0 ? "text-3xl sm:text-4xl" : "text-2xl"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200">
                      {item.description}
                    </p>
                  </article>
                ))}
              </StaggerGroup>
            </div>
          </div>
        </section>
      )}

      {/* 04 — Cyber Cafe, Printing & Online Govt. Services */}
      {(() => {
        const displayServices =
          projects.length > 0 ? projects : SERVICE_FALLBACK_ITEMS;
        return (
          <section className="bg-white">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
              <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-3">
                    <span className="mono-index text-xs font-medium text-accent">
                      04
                    </span>
                    <span className="mono-index text-[11px] uppercase text-muted">
                      Cyber Cafe &amp; Printing Desk
                    </span>
                  </div>
                  <h2 className="display-section mt-3 text-primary">
                    {home.projects_heading || "Cyber Cafe, Printing & Online Services"}
                  </h2>
                  {home.projects_subtitle && (
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {home.projects_subtitle}
                    </p>
                  )}
                </div>
                <Link
                  href="/services"
                  className="editorial-link mono-index shrink-0 text-[11px] uppercase text-primary hover:text-accent"
                >
                  <span>All Services</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <ServiceCatalogClient
                services={displayServices}
                brandName={settings.brand_name}
                whatsapp={settings.whatsapp}
                compact
              />
            </div>
          </section>
        );
      })()}

      {/* 05 — Verified Student Voices (Editorial Pull-Quote Showcase) */}
      <section className="bg-paper hairline-t hairline-b">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="mb-10 flex items-center gap-3">
            <span className="mono-index text-xs font-medium text-accent">
              05
            </span>
            <span className="mono-index text-[11px] uppercase text-muted">
              {home.reviews_heading || "Student Voices"}
            </span>
          </div>

          <ReviewShowcase reviews={reviews} />
        </div>
      </section>

      {/* 06 — Asymmetric Center Photography Spread */}
      {gallery.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span className="mono-index text-xs font-medium text-accent">
                    06
                  </span>
                  <span className="mono-index text-[11px] uppercase text-muted">
                    Gallery
                  </span>
                </div>
                <h2 className="display-section mt-3 text-primary">
                  {home.gallery_heading || "Inside Bajwa Computers"}
                </h2>
              </div>
              {home.gallery_subtitle && (
                <p className="max-w-sm text-sm text-muted">
                  {home.gallery_subtitle}
                </p>
              )}
            </div>

            <CenterGalleryStrip items={gallery} />
          </div>
        </section>
      )}

      {/* 07 — Action Strip (Warm Paper-Deep Contrast Before Navy Footer) */}
      <section className="bg-paper-deep hairline-t">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-xl">
            <span className="mono-index text-[11px] uppercase text-accent">
              Admissions &amp; Enquiries
            </span>
            <h2 className="display-section mt-2 text-primary">
              {home.contact_strip_heading || "Ready to get started?"}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {home.contact_strip_body}
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            {telHref && (
              <a
                href={telHref}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-primary-hover"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Desk</span>
              </a>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center justify-center bg-accent px-6 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-hover"
              >
                WhatsApp
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 border border-primary px-6 text-xs font-semibold uppercase tracking-widest text-primary transition-colors hover:bg-primary hover:text-white"
            >
              <span>Enquiry Form</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
