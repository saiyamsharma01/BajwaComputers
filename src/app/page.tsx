import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { AestheticCarousel } from "@/components/AestheticCarousel";
import { CenterGalleryStrip } from "@/components/CenterGalleryStrip";
import { CourseLedger } from "@/components/CourseLedger";
import { DynamicIcon } from "@/components/DynamicIcon";
import { HeroCarousel } from "@/components/HeroCarousel";
import {
  ClipWipeReveal,
  MagneticWrap,
  ParallaxStage,
} from "@/components/motion/CinemaMotion";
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
import { ThreePaths } from "@/components/ThreePaths";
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
import { formatTelUrl, formatWhatsAppUrl, safeHref } from "@/lib/utils";

export const revalidate = 300;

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
  const mapHref = safeHref(settings.map_link_url);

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

  const displayServices =
    projects.length > 0 ? projects : SERVICE_FALLBACK_ITEMS;

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      {/* 00 — Flagship Full-Bleed Editorial Hero */}
      <HeroCarousel sliders={sliders} homeContent={home} settings={settings} />

      {/* Smooth Continuous Capabilities Ticker */}
      <ServicesTicker items={tickerItems} />

      {/* Optional DB-driven Stats strip */}
      {stats.length > 0 && (
        <section className="bg-milk hairline-b">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-latte px-4 sm:px-6 lg:grid-cols-4 lg:px-10">
            {stats.map((stat) => (
              <div key={stat.id} className="px-4 py-10 text-center">
                <p className="font-display text-4xl text-burgundy sm:text-5xl">
                  <CountUpStat raw={stat.title} />
                </p>
                <p className="mt-1.5 text-sm text-muted">
                  {stat.subtitle || stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 01 — Three Interactive Paths: Learn, Buy, Get help */}
      <section className="grain-surface bg-mocha">
        <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-28 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="display-section text-espresso">
                One place to learn, buy, and get help.
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                Choose where you want to start today at {settings.brand_name}.
              </p>
            </div>
            <Link
              href="/check-result"
              className="editorial-link shrink-0 text-sm font-semibold text-burgundy"
            >
              <span>Check exam result</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ClipWipeReveal>
            <ThreePaths />
          </ClipWipeReveal>
        </div>
      </section>

      {/* 01b — Aesthetic Image Showcase Carousel (Unsplash + Hover Animations) */}
      <section className="bg-milk hairline-t hairline-b">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <ClipWipeReveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="display-section text-espresso">
                Designed for focus &amp; craft.
              </h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
                Swipe or hover through our curated learning, coding, and workspace gallery.
              </p>
            </div>
          </ClipWipeReveal>
          <ParallaxStage amount={14}>
            <AestheticCarousel />
          </ParallaxStage>
        </div>
      </section>

      {/* 02 — Interactive Numbered Course Ledger (Milk Surface) */}
      <section className="bg-milk hairline-t hairline-b">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-28 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h2 className="display-section text-espresso">
                {home.courses_heading || "Training programs"}
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                Hands-on computer courses taught step by step inside our Batala center.
              </p>
            </div>
            <Link
              href="/courses"
              className="editorial-link shrink-0 text-sm font-semibold text-burgundy"
            >
              <span>View full catalog</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <CourseLedger courses={courses} />
        </div>
      </section>

      {/* 03 — Deep Burgundy Brand Story & Approach */}
      <section className="grain-surface bg-burgundy text-milk">
        <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-28 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <h2 className="display-section text-milk">
                {home.about_heading || settings.brand_name}
              </h2>
              <WordScrollHighlight
                text={home.about_body || settings.about_content?.story_body || ""}
                className="mt-6 max-w-xl text-base leading-relaxed text-milk/95 sm:text-lg"
              />

              <div className="mt-8 grid gap-5 pt-6 hairline-t-dark sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-mocha">Hours</p>
                  <p className="mt-1 text-sm text-milk">
                    {settings.working_hours || "Mon – Sat"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-mocha">Direct line</p>
                  <p className="mt-1 text-sm text-milk">
                    {telHref ? (
                      <a href={telHref} className="editorial-link">
                        {settings.phone}
                      </a>
                    ) : (
                      settings.phone
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 pt-4">
                <Link
                  href="/about"
                  className="tap-press inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-milk px-5 text-sm font-semibold text-burgundy transition-colors hover:bg-mocha"
                >
                  <span>Read our story</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/verify-employee"
                  className="tap-press inline-flex min-h-[46px] items-center gap-2 rounded-sm border border-milk/50 px-5 text-sm font-semibold text-milk transition-colors hover:bg-milk hover:text-burgundy"
                >
                  <span>Verify staff</span>
                </Link>
              </div>
            </div>

            {whyItems.length > 0 && (
              <StaggerGroup className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {whyItems.map((item, idx) => (
                  <article
                    key={item.id}
                    data-stagger-item
                    className={`rounded-lg border border-milk/20 p-7 transition-colors hover:border-mocha/70 ${
                      idx === 0 ? "bg-burgundy-deep sm:col-span-2" : "bg-milk/[0.06]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-mocha">
                      <DynamicIcon name={item.icon_name} className="h-5 w-5" />
                      <span className="mono-index text-xs text-milk/80">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3
                      className={`font-display mt-5 text-milk ${
                        idx === 0 ? "text-3xl sm:text-4xl" : "text-2xl"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-milk/90">
                      {item.description}
                    </p>
                  </article>
                ))}
              </StaggerGroup>
            )}
          </div>
        </div>
      </section>

      {/* 04 — Cyber Cafe, Printing & Online Services (Mocha Cream) */}
      <section className="grain-surface bg-mocha">
        <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-28 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h2 className="display-section text-espresso">
                {home.projects_heading || "Cyber cafe, printing & online services"}
              </h2>
              {home.projects_subtitle && (
                <p className="mt-3 text-base leading-relaxed text-muted">
                  {home.projects_subtitle}
                </p>
              )}
            </div>
            <Link
              href="/services"
              className="editorial-link shrink-0 text-sm font-semibold text-burgundy"
            >
              <span>All services</span>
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

      {/* 05 — Verified Student Voices (Milk Surface) */}
      <section className="bg-milk hairline-t hairline-b">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-28 lg:px-10">
          <div className="mb-10">
            <h2 className="display-section text-espresso">
              {home.reviews_heading || "What our students say"}
            </h2>
          </div>

          <ReviewShowcase reviews={reviews} />
        </div>
      </section>

      {/* 06 — Center Photography Spread (Mocha Cream) */}
      {gallery.length > 0 && (
        <section className="grain-surface bg-mocha">
          <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-28 lg:px-10">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h2 className="display-section text-espresso">
                  {home.gallery_heading || "Inside Bajwa Computers"}
                </h2>
              </div>
              {home.gallery_subtitle && (
                <p className="max-w-sm text-base text-muted">
                  {home.gallery_subtitle}
                </p>
              )}
            </div>

            <CenterGalleryStrip items={gallery} />
          </div>
        </section>
      )}

      {/* 07 — Giant Editorial Closing Contact Invitation */}
      <section className="bg-milk hairline-t">
        <EditorialReveal className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-end lg:px-10 lg:py-28">
          <div className="max-w-2xl">
            <h2 className="display-hero text-espresso">
              {home.contact_strip_heading || "Visit us or say hello."}
            </h2>
            {home.contact_strip_body && (
              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
                {home.contact_strip_body}
              </p>
            )}
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            {telHref && (
              <MagneticWrap>
                <a
                  href={telHref}
                  className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-sm bg-burgundy px-6 text-sm font-semibold text-milk transition-colors hover:bg-burgundy-deep"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call desk</span>
                </a>
              </MagneticWrap>
            )}
            {waHref && (
              <MagneticWrap>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[50px] w-full items-center justify-center rounded-sm border border-burgundy px-6 text-sm font-semibold text-burgundy transition-colors hover:bg-burgundy hover:text-milk"
                >
                  WhatsApp
                </a>
              </MagneticWrap>
            )}
            {mapHref && (
              <a
                href={mapHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm border border-latte px-6 text-sm font-semibold text-espresso transition-colors hover:border-burgundy hover:text-burgundy"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>Directions</span>
              </a>
            )}
            <Link
              href="/contact"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-sm border border-latte px-6 text-sm font-semibold text-espresso transition-colors hover:border-burgundy hover:text-burgundy"
            >
              <span>Enquire now</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </EditorialReveal>
      </section>
    </PublicShell>
  );
}
