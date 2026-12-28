"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/motion/tokens";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Hairline scroll-progress bar docked along the sticky header bottom edge.
 */
export function ScrollProgressRule() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: MOTION.easeScrub,
          transformOrigin: "left center",
          scrollTrigger: {
            start: 0,
            end: "max",
            scrub: 0.15,
          },
        }
      );
    });

    return () => mm.revert();
  }, []);

  return (
    <div
      className="pointer-events-none h-[2px] w-full overflow-hidden bg-transparent"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-accent"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

/**
 * Subtle editorial reveal for section copy & architectural blocks.
 * Never hides content permanently when JS fails or reduced-motion is enabled.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = MOTION.distanceY,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(el, {
          y,
          opacity: 0,
          duration: MOTION.durationReveal,
          delay,
          ease: MOTION.easeEditorial,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, ref);

    return () => ctx.revert();
  }, [delay, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Masked photographic aperture reveal with subtle desktop-only scroll parallax.
 */
export function ApertureFrame({
  children,
  className,
  parallax = true,
}: {
  children: React.ReactNode;
  className?: string;
  parallax?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Lightweight entrance on all non-reduced-motion viewports
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(el, {
          clipPath: "inset(8% 0% 0% 0%)",
          duration: MOTION.durationAperture,
          ease: MOTION.easeMask,
          clearProps: "clipPath",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Gentle scrub scale only on larger viewports (zero mobile jank)
      if (parallax) {
        mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
          const media = el.querySelector("img");
          if (!media) return;
          gsap.fromTo(
            media,
            { scale: 1.07, yPercent: -2 },
            {
              scale: 1,
              yPercent: 2,
              ease: MOTION.easeScrub,
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.4,
              },
            }
          );
        });
      }
    }, frameRef);

    return () => ctx.revert();
  }, [parallax]);

  return (
    <div ref={frameRef} className={className}>
      {children}
    </div>
  );
}

/**
 * Staggered reveal for numbered ledger rows or editorial lists.
 */
export function StaggerGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const items = el.querySelectorAll("[data-stagger-item]");
      if (items.length === 0) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(items, {
          y: 18,
          opacity: 0,
          duration: 0.65,
          stagger: MOTION.staggerRow,
          ease: MOTION.easeEditorial,
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
