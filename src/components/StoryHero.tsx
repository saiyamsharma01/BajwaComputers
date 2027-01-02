"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { sfx } from "@/lib/sound";
import { formatTelUrl, safeHref } from "@/lib/utils";
import type { HeroSlider, HomeContent, SiteSettings } from "@/types/db";

export function StoryHero({
  sliders,
  homeContent,
  settings,
}: {
  sliders: HeroSlider[];
  homeContent: HomeContent;
  settings: SiteSettings;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, -42]);
  const insetY = useTransform(scrollYProgress, [0, 1], [0, -76]);
  const stickerRotate = useTransform(scrollYProgress, [0, 1], [-3, 9]);

  const firstSlide = sliders[0];
  const heroImage = firstSlide?.image_url || "/images/bajwa-storefront.jpg";
  const heroTitle =
    firstSlide?.title ||
    homeContent.hero_fallback_heading ||
    "Where skills are built & tech gets solved.";
  const heroSubtitle =
    firstSlide?.subtitle ||
    homeContent.hero_fallback_subtitle ||
    "Hands-on computer training, cyber cafe printing, online government services, and essential accessories — all at one friendly counter in Batala.";
  const telHref = formatTelUrl(settings.phone);
  const mapHref = safeHref(settings.map_link_url);

  return (
    <section
      ref={sectionRef}
      className="grain-surface relative overflow-hidden bg-cream"
    >
      <div className="relative mx-auto max-w-[1440px] px-4 pb-16 pt-10 sm:px-6 md:pb-24 md:pt-14 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Statement */}
          <div className="lg:col-span-7">
            <motion.span
              initial={{ opacity: 0, y: 12, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="story-sticker font-script inline-block rounded-full bg-pink px-5 py-1.5 text-xl font-bold text-ink"
            >
              {firstSlide?.badge_text || "ISO 9001-2015 · Batala, Punjab"}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.08,
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="display-hero mt-6 uppercase text-ink"
            >
              {heroTitle}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.18,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              {heroSubtitle}
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26, duration: 0.55 }}
              className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <Link
                href="/courses"
                onClick={() => sfx.tap()}
                className="story-btn inline-flex min-h-[50px] w-full items-center justify-center gap-2 bg-tomato px-6 text-sm font-bold text-cream sm:w-auto sm:px-7"
              >
                <span>Explore courses</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="grid grid-cols-2 gap-3 sm:flex sm:gap-3.5">
                <Link
                  href="/shop"
                  onClick={() => sfx.tap()}
                  className="story-btn inline-flex min-h-[50px] items-center justify-center gap-2 bg-mustard px-5 text-sm font-bold text-ink sm:px-7"
                >
                  <span>Visit shop</span>
                </Link>
                <Link
                  href="/check-result"
                  onClick={() => sfx.tap()}
                  className="story-btn inline-flex min-h-[50px] items-center justify-center gap-2 bg-cream-soft px-5 text-sm font-bold text-ink sm:px-6"
                >
                  <span>Check result</span>
                </Link>
              </div>
            </motion.div>

            {/* Quick Local Trust Strip */}
            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 pt-6 hairline-t text-sm font-medium text-ink">
              {settings.working_hours && (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-ink bg-teal"
                    aria-hidden="true"
                  />
                  <span>{settings.working_hours}</span>
                </span>
              )}
              {telHref && (
                <a
                  href={telHref}
                  className="editorial-link inline-flex items-center gap-1.5 font-bold text-teal"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>
              )}
              {mapHref && (
                <a
                  href={mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link inline-flex items-center gap-1.5 font-bold text-ink"
                >
                  <MapPin className="h-4 w-4 text-tomato" aria-hidden="true" />
                  <span>Umarpura, Batala</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Framed Real Photo Collage */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              delay: 0.14,
              duration: 0.75,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative mx-auto w-full max-w-lg lg:col-span-5 lg:max-w-none"
          >
            <motion.div
              style={{ y: photoY }}
              className="story-card relative aspect-[4/3] overflow-hidden bg-cream-soft sm:rotate-2"
            >
              <Image
                src={heroImage}
                alt={`${settings.brand_name} in Batala`}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-[50%_28%]"
                priority
                fetchPriority="high"
              />
            </motion.div>

            {/* Floating inset campus photo with deeper parallax */}
            <motion.div
              style={{ y: insetY }}
              className="story-card absolute -bottom-6 -left-3 hidden h-28 w-40 overflow-hidden bg-cream-soft -rotate-3 sm:block lg:-left-8 lg:h-32 lg:w-44"
            >
              <Image
                src="/images/center-main-counter.jpg"
                alt="Inside Bajwa Computers counter"
                fill
                sizes="180px"
                className="object-cover"
                loading="eager"
              />
            </motion.div>

            {/* Floating handwritten sticker with scroll-linked tilt */}
            <motion.div
              style={{ rotate: stickerRotate }}
              className="story-sticker font-script absolute right-2 -top-3 rounded-2xl bg-mustard px-3.5 py-1 text-base font-bold text-ink sm:-right-4 sm:-top-4 sm:px-4 sm:py-1.5 sm:text-lg"
            >
              Walk in anytime!
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
