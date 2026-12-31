"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CenterOpenBadge } from "@/components/CenterOpenBadge";
import { MagneticAction } from "@/components/motion/StoryMotion";
import { QuickFinderBar } from "@/components/QuickFinderBar";
import { MOTION } from "@/lib/motion/tokens";
import { safeHref } from "@/lib/utils";
import type { HeroSlider, HomeContent, SiteSettings } from "@/types/db";

const DEFAULT_HERO_IMAGE = "/images/bajwa-storefront-v2.jpg";

export function HeroCarousel({
  sliders,
  homeContent,
  settings,
}: {
  sliders: HeroSlider[];
  homeContent: HomeContent;
  settings: SiteSettings;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusText, setStatusText] = useState("");

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const wrapped = (index + sliders.length) % sliders.length;
      track.scrollTo({
        left: wrapped * track.clientWidth,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
      setActiveIndex(wrapped);
      setStatusText(`Slide ${wrapped + 1} of ${sliders.length}`);
    },
    [sliders.length]
  );

  // Entrance timeline on mount (never traps text invisible on reduced motion)
  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const targets = root.querySelectorAll("[data-hero-enter]");
        if (targets.length === 0) return;
        gsap.from(targets, {
          y: 28,
          opacity: 0,
          duration: MOTION.durationReveal,
          stagger: 0.08,
          ease: MOTION.easeMask,
          clearProps: "transform,opacity",
        });
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || sliders.length <= 1) return;

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (track.clientWidth === 0) return;
        const idx = Math.round(track.scrollLeft / track.clientWidth);
        if (idx >= 0 && idx < sliders.length) {
          setActiveIndex(idx);
        }
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      track.removeEventListener("scroll", onScroll);
    };
  }, [sliders.length]);

  useEffect(() => {
    if (sliders.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % sliders.length;
        const track = trackRef.current;
        if (track) {
          track.scrollTo({ left: next * track.clientWidth, behavior: "smooth" });
        }
        return next;
      });
    }, 7000);
    return () => window.clearInterval(id);
  }, [sliders.length]);

  if (sliders.length === 0) {
    return (
      <section ref={heroRef} className="relative bg-primary text-white">
        <div className="relative w-full md:min-h-[82svh] md:max-h-[900px]">
          {/* Desktop full-bleed illuminated storefront */}
          <Image
            src={DEFAULT_HERO_IMAGE}
            alt={`${settings.brand_name} storefront in Batala`}
            fill
            sizes="100vw"
            className="hero-kenburns hidden object-cover object-top md:block"
            priority
            fetchPriority="high"
          />
          <div
            className="photo-scrim-editorial absolute inset-0 hidden md:block"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex max-w-7xl flex-col justify-between md:min-h-[82svh] md:max-h-[900px] md:px-6 md:pb-14 md:pt-8 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hairline-b-dark md:px-0 md:pb-4 md:pt-0">
              <span className="mono-index text-[11px] uppercase text-sky-300">
                {settings.brand_name} · ISO 9001-2015 Certified
              </span>
              <CenterOpenBadge dark />
            </div>

            {/* Mobile uncropped 16:9 illuminated storefront frame */}
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-sky-400/25 bg-primary md:hidden">
              <Image
                src={DEFAULT_HERO_IMAGE}
                alt={`${settings.brand_name} storefront in Batala`}
                fill
                sizes="100vw"
                className="object-cover object-center"
                priority
                fetchPriority="high"
              />
            </div>

            <div className="mt-auto grid gap-8 px-4 pb-10 pt-8 md:px-0 md:pb-0 md:pt-20 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <h1 data-hero-enter className="display-hero text-balance text-white">
                  {homeContent.hero_fallback_heading ||
                    "Bajwa Computers — Center & Cyber Cafe"}
                </h1>
                <p
                  data-hero-enter
                  className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
                >
                  {homeContent.hero_fallback_subtitle ||
                    "Advance Basic, DCA/ADCA, MS Word, Internet, Adobe Photoshop, Typing (Hindi, English, Punjabi), Programming (HTML, CSS, JS, Python) & AI courses — plus photostat, printout, spiral binding, lamination & complete govt. online services in Batala."}
                </p>
                <div data-hero-enter className="mt-7 max-w-xl">
                  <QuickFinderBar />
                </div>
              </div>

              <div
                data-hero-enter
                className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end"
              >
                <MagneticAction className="w-full sm:w-auto">
                  <Link
                    href="/courses"
                    className="tap-press inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-accent px-7 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-hover sm:w-auto lg:min-w-[230px]"
                  >
                    <span>Explore Courses</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </MagneticAction>
                <Link
                  href="/services"
                  className="inline-flex min-h-[52px] w-full items-center justify-center border border-white/35 bg-primary/50 px-7 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-primary sm:w-auto lg:min-w-[230px]"
                >
                  All Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={heroRef}
      className="relative bg-primary text-white"
      aria-roledescription="carousel"
      aria-label="Featured Bajwa Computers highlights"
    >
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label="Hero slides"
        className="carousel-track touch-pan-x"
      >
        {sliders.map((slide, idx) => {
          const primaryHref = safeHref(slide.primary_cta_href);
          const secondaryHref = safeHref(slide.secondary_cta_href);
          const isFirst = idx === 0;
          const desktopSrc = slide.image_url || DEFAULT_HERO_IMAGE;
          const mobileSrc = slide.mobile_image_url || desktopSrc;

          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${sliders.length}`}
              className="carousel-slide relative w-full overflow-hidden md:min-h-[82svh] md:max-h-[900px]"
            >
              {/* Desktop full-bleed illuminated storefront */}
              <Image
                src={desktopSrc}
                alt={slide.title}
                fill
                sizes="100vw"
                className={`hidden object-cover object-top md:block ${
                  isFirst ? "hero-kenburns" : ""
                }`}
                priority={isFirst}
                loading={isFirst ? undefined : "lazy"}
                fetchPriority={isFirst ? "high" : "low"}
              />
              <div
                className="photo-scrim-editorial absolute inset-0 hidden md:block"
                aria-hidden="true"
              />

              <div className="relative mx-auto flex max-w-7xl flex-col justify-between md:min-h-[82svh] md:max-h-[900px] md:px-6 md:pb-14 md:pt-8 lg:px-8">
                {/* Top Hairline Masthead */}
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hairline-b-dark md:px-0 md:pb-4 md:pt-0">
                  <span className="mono-index text-[11px] uppercase text-sky-300">
                    {slide.badge_text || settings.brand_name}
                  </span>
                  <CenterOpenBadge dark />
                </div>

                {/* Mobile uncropped 16:9 illuminated storefront frame */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-sky-400/25 bg-primary md:hidden">
                  <Image
                    src={mobileSrc}
                    alt={slide.title}
                    fill
                    sizes="100vw"
                    className="object-cover object-center"
                    priority={isFirst}
                    loading={isFirst ? undefined : "lazy"}
                    fetchPriority={isFirst ? "high" : "low"}
                  />
                </div>

                {/* Bottom-Anchored Editorial Composition */}
                <div className="mt-auto grid gap-8 px-4 pb-10 pt-8 md:px-0 md:pb-0 md:pt-20 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-8">
                    {isFirst ? (
                      <h1
                        data-hero-enter
                        className="display-hero text-balance text-white"
                      >
                        {slide.title}
                      </h1>
                    ) : (
                      <h2 className="display-hero text-balance text-white">
                        {slide.title}
                      </h2>
                    )}
                    {slide.subtitle && (
                      <p
                        data-hero-enter={isFirst ? true : undefined}
                        className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg"
                      >
                        {slide.subtitle}
                      </p>
                    )}
                    {isFirst && (
                      <div data-hero-enter className="mt-7 max-w-xl">
                        <QuickFinderBar />
                      </div>
                    )}
                  </div>

                  <div
                    data-hero-enter={isFirst ? true : undefined}
                    className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end"
                  >
                    {primaryHref && slide.primary_cta_label && (
                      <MagneticAction className="w-full sm:w-auto">
                        <Link
                          href={primaryHref}
                          className="tap-press inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-accent px-7 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-accent-hover sm:w-auto lg:min-w-[230px]"
                        >
                          <span>{slide.primary_cta_label}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </MagneticAction>
                    )}
                    {secondaryHref && slide.secondary_cta_label && (
                      <Link
                        href={secondaryHref}
                        className="inline-flex min-h-[52px] w-full items-center justify-center border border-white/35 bg-primary/50 px-7 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-primary sm:w-auto lg:min-w-[230px]"
                      >
                        {slide.secondary_cta_label}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Slide Control Bar */}
      {sliders.length > 1 && (
        <div className="bg-primary text-white hairline-t-dark">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <span className="mono-index text-xs text-sky-300">
                0{activeIndex + 1} / 0{sliders.length}
              </span>
              <div className="hidden items-center gap-1 sm:flex" role="tablist" aria-label="Choose slide">
                {sliders.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => scrollToSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                    aria-current={idx === activeIndex ? "true" : undefined}
                    className="group flex min-h-[44px] min-w-[32px] items-center justify-center px-1"
                  >
                    <span
                      className={`block h-[2px] transition-all ${
                        idx === activeIndex
                          ? "w-12 bg-accent"
                          : "w-6 bg-white/35 group-hover:bg-white/70"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                aria-label="Previous slide"
                className="tap-press grid h-11 w-11 place-items-center border border-white/25 text-white transition-colors hover:border-sky-300 hover:text-sky-300"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                aria-label="Next slide"
                className="tap-press grid h-11 w-11 place-items-center border border-white/25 text-white transition-colors hover:border-sky-300 hover:text-sky-300"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="visually-hidden" role="status" aria-live="polite">
        {statusText}
      </p>
    </section>
  );
}
