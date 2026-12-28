"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, GraduationCap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { safeHref } from "@/lib/utils";
import type { HeroSlider, HomeContent, SiteSettings } from "@/types/db";

export function HeroCarousel({
  sliders,
  homeContent,
  settings,
}: {
  sliders: HeroSlider[];
  homeContent: HomeContent;
  settings: SiteSettings;
}) {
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
    }, 6500);
    return () => window.clearInterval(id);
  }, [sliders.length]);

  if (sliders.length === 0) {
    return (
      <section className="relative overflow-hidden bg-primary text-white">
        <div className="bg-grid-pattern absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{settings.brand_name}</span>
            </div>
            <h1 className="mt-6 text-balance font-serif text-4xl font-normal leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {homeContent.hero_fallback_heading ||
                "Build practical digital skills for your career"}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {homeContent.hero_fallback_subtitle || settings.tagline}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/courses"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                <span>Explore Courses</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/check-result"
                className="inline-flex min-h-[48px] items-center rounded-lg border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Check Result
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-amber-200">
                Quick Access
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <Link
                  href="/courses"
                  className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
                >
                  <span>Browse All Training Programs</span>
                  <ArrowRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
                </Link>
                <Link
                  href="/check-result"
                  className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
                >
                  <span>Student Result &amp; PDF Marksheet</span>
                  <ArrowRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
                </Link>
                <Link
                  href="/verify-employee"
                  className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
                >
                  <span>Verify Employee Credentials</span>
                  <ArrowRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
                >
                  <span>Enquire About Upcoming Batches</span>
                  <ArrowRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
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
      className="relative overflow-hidden bg-primary text-white"
      aria-roledescription="carousel"
      aria-label="Featured announcements"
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
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${sliders.length}`}
              className="carousel-slide relative min-h-[460px] w-full sm:min-h-[540px]"
            >
              <Image
                src={slide.image_url}
                alt={slide.title}
                fill
                sizes="100vw"
                className="object-cover"
                priority={isFirst}
                loading={isFirst ? undefined : "lazy"}
                fetchPriority={isFirst ? "high" : "low"}
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-primary/92 via-primary/75 to-primary/30"
                aria-hidden="true"
              />
              <div className="relative mx-auto flex min-h-[460px] max-w-7xl flex-col justify-center px-4 py-16 sm:min-h-[540px] sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                  {slide.badge_text && (
                    <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-200">
                      {slide.badge_text}
                    </span>
                  )}
                  {isFirst ? (
                    <h1 className="mt-5 text-balance font-serif text-4xl leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                      {slide.title}
                    </h1>
                  ) : (
                    <h2 className="mt-5 text-balance font-serif text-4xl leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                      {slide.title}
                    </h2>
                  )}
                  {slide.subtitle && (
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                      {slide.subtitle}
                    </p>
                  )}
                  {(primaryHref || secondaryHref) && (
                    <div className="mt-8 flex flex-wrap gap-3">
                      {primaryHref && slide.primary_cta_label && (
                        <Link
                          href={primaryHref}
                          className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
                        >
                          <span>{slide.primary_cta_label}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                      {secondaryHref && slide.secondary_cta_label && (
                        <Link
                          href={secondaryHref}
                          className="inline-flex min-h-[48px] items-center rounded-lg border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                        >
                          {slide.secondary_cta_label}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sliders.length > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-between px-3 sm:px-6">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              aria-label="Previous slide"
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-primary/70 text-white backdrop-blur transition-colors hover:bg-primary"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              aria-label="Next slide"
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-primary/70 text-white backdrop-blur transition-colors hover:bg-primary"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Choose a slide"
            className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
          >
            {sliders.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  aria-current={active ? "true" : undefined}
                  className={`h-3 rounded-full border border-white/50 transition-all ${
                    active ? "w-8 bg-accent border-accent" : "w-3 bg-white/40 hover:bg-white/75"
                  }`}
                />
              );
            })}
          </nav>
        </>
      )}

      <p className="visually-hidden" role="status" aria-live="polite">
        {statusText}
      </p>
    </section>
  );
}
