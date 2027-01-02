import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { AestheticCarousel } from "@/components/AestheticCarousel";
import { CenterGalleryStrip } from "@/components/CenterGalleryStrip";
import { CourseLedger } from "@/components/CourseLedger";
import { DynamicIcon } from "@/components/DynamicIcon";
import {
  ClipWipeReveal,
  KineticScrollBand,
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
import { StoryHero } from "@/components/StoryHero";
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
    ...projects.slice(0, 8).map((p) => p.title),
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

      {/* 00 — Retro Storybook Hero (Framed real storefront photo + bold display type) */}
      <StoryHero sliders={sliders} homeContent={home} settings={settings} />

      {/* Mustard Star-Separated Ticker with Pause Button */}
      <ServicesTicker items={tickerItems} />

      {/* Stats Strip (Outlined Storybook Cards) */}
      {stats.length > 0 && (
        <section className="bg-cream-deep hairline-b">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-10">
            {stats.map((stat, idx) => (
              <div
                key={stat.id}
                className={`story-card px-5 py-6 text-center ${
                  idx % 2 === 0 ? "bg-cream-soft" : "bg-mustard/65"
                }`}
              >
                <p className="font-display text-4xl text-ink sm:text-5xl">
                  <CountUpStat raw={stat.title} />
                </p>
                <p className="mt-1.5 text-sm font-semibold text-ink/80">
                  {stat.subtitle || stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 01 — Three Interactive Paths: Learn, Buy, Get help */}
      <section className="grain-surface bg-cream">
        <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="story-sticker font-script inline-block rounded-full bg-pink px-4 py-1 text-lg font-bold text-ink">
                Your neighbourhood tech spot
              </span>
              <h2 className="display-section mt-4 uppercase text-ink">
                One place to learn, buy &amp; get help.
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                Pick where you want to start today at {settings.brand_name}.
              </p>
            </div>
            <Link
              href="/check-result"
              className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 bg-mustard px-5 text-sm font-bold text-ink"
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

      {/* 02 — Aesthetic Workspace Carousel (Unsplash + Tactile Storybook Frames) */}
      <section className="bg-cream-soft hairline-t hairline-b">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <ClipWipeReveal className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-script text-2xl font-bold text-tomato">
                Visual highlights
              </span>
              <h2 className="display-section mt-1 uppercase text-ink">
                Designed for focus &amp; craft.
              </h2>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
                Swipe or hover through curated learning, coding, and workspace moments.
              </p>
            </div>
          </ClipWipeReveal>
          <ParallaxStage amount={12}>
            <AestheticCarousel />
          </ParallaxStage>
        </div>
      </section>

      {/* Famous Awwwards Scroll-Scrubbed Kinetic Text Band */}
      <KineticScrollBand />

      {/* 03 — Courses Ledger (Cream Background) */}
      <section className="bg-cream hairline-b">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <span className="story-sticker font-script inline-block rounded-full bg-mustard px-4 py-0.5 text-lg font-bold text-ink">
                Hands-on batches
              </span>
              <h2 className="display-section mt-3 uppercase text-ink">
                {home.courses_heading || "Training programs"}
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                Step-by-step computer training taught personally inside our Batala center.
              </p>
            </div>
            <Link
              href="/courses"
              className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 bg-cream-soft px-5 text-sm font-bold text-ink"
            >
              <span>Full catalog</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <CourseLedger courses={courses} />
        </div>
      </section>

      {/* 04 — Teal Brand Story & Why Choose Us Band */}
      <section className="grain-surface border-y-2 border-ink bg-teal text-cream">
        <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-28 lg:col-span-5">
              <span className="story-sticker font-script inline-block rounded-full bg-pink px-4 py-0.5 text-lg font-bold text-ink">
                Our story
              </span>
              <h2 className="display-section mt-4 uppercase text-cream">
                {home.about_heading || settings.brand_name}
              </h2>
              <WordScrollHighlight
                text={home.about_body || settings.about_content?.story_body || ""}
                className="mt-5 max-w-xl text-base leading-relaxed text-cream/95 sm:text-lg"
              />

              <div className="mt-8 flex flex-wrap gap-3 pt-4">
                <Link
                  href="/about"
                  className="story-btn inline-flex min-h-[48px] items-center gap-2 bg-mustard px-6 text-sm font-bold text-ink"
                >
                  <span>Read our story</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/verify-employee"
                  className="story-btn inline-flex min-h-[48px] items-center gap-2 bg-cream-soft px-6 text-sm font-bold text-ink"
                >
                  <span>Verify staff</span>
                </Link>
              </div>
            </div>

            {whyItems.length > 0 && (
              <StaggerGroup className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                {whyItems.map((item, idx) => (
                  <article
                    key={item.id}
                    data-stagger-item
                    className={`story-card p-6 text-ink ${
                      idx === 0
                        ? "bg-mustard sm:col-span-2"
                        : idx % 2 === 1
                        ? "bg-cream-soft -rotate-1"
                        : "bg-pink/90 rotate-1"
                    }`}
                  >
                    <div className="flex items-center justify-between text-ink">
                      <DynamicIcon name={item.icon_name} className="h-6 w-6" />
                      <span className="mono-index text-xs font-bold">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3
                      className={`font-display mt-4 uppercase text-ink ${
                        idx === 0 ? "text-3xl sm:text-4xl" : "text-2xl"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink/85 sm:text-base">
                      {item.description}
                    </p>
                  </article>
                ))}
              </StaggerGroup>
            )}
          </div>
        </div>
      </section>

      {/* 05 — Cyber Cafe, Printing & Online Services */}
      <section className="grain-surface bg-cream">
        <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="font-script text-2xl font-bold text-teal">
                Counter &amp; document desk
              </span>
              <h2 className="display-section mt-1 uppercase text-ink">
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
              className="story-btn inline-flex min-h-[46px] shrink-0 items-center gap-2 bg-tomato px-5 text-sm font-bold text-cream"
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

      {/* 06 — Verified Student Voices */}
      <section className="bg-cream-soft hairline-t hairline-b">
        <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
          <div className="mb-10">
            <span className="story-sticker font-script inline-block rounded-full bg-mustard px-4 py-0.5 text-lg font-bold text-ink">
              Real student voices
            </span>
            <h2 className="display-section mt-3 uppercase text-ink">
              {home.reviews_heading || "What our students say"}
            </h2>
          </div>

          <ReviewShowcase reviews={reviews} />
        </div>
      </section>

      {/* 07 — Real Inside Photos Gallery */}
      {gallery.length > 0 && (
        <section className="grain-surface bg-cream">
          <div className="relative mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:py-24 lg:px-10">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-script text-2xl font-bold text-tomato">
                  Inside our center
                </span>
                <h2 className="display-section mt-1 uppercase text-ink">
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

      {/* 08 — Closing Contact Invitation */}
      <section className="bg-mustard hairline-t">
        <EditorialReveal className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-4 py-20 sm:px-6 lg:flex-row lg:items-end lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <span className="font-script text-2xl font-bold text-ink">
              We always reply!
            </span>
            <h2 className="display-hero mt-2 uppercase text-ink">
              {home.contact_strip_heading || "Visit us or say hello."}
            </h2>
            {home.contact_strip_body && (
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/85">
                {home.contact_strip_body}
              </p>
            )}
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            {telHref && (
              <MagneticWrap>
                <a
                  href={telHref}
                  className="story-btn inline-flex min-h-[50px] w-full items-center justify-center gap-2 bg-tomato px-6 text-sm font-bold text-cream"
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
                  className="story-btn inline-flex min-h-[50px] w-full items-center justify-center bg-teal px-6 text-sm font-bold text-cream"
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
                className="story-btn inline-flex min-h-[50px] items-center justify-center gap-2 bg-cream-soft px-6 text-sm font-bold text-ink"
              >
                <MapPin className="h-4 w-4 text-tomato" aria-hidden="true" />
                <span>Directions</span>
              </a>
            )}
            <Link
              href="/contact"
              className="story-btn inline-flex min-h-[50px] items-center justify-center gap-2 bg-pink px-6 text-sm font-bold text-ink"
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
