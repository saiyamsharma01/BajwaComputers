"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * GSAP ScrollTrigger word-by-word highlight reveal for editorial manifesto text.
 * Progressive enhancement: fully legible even without JS or with reduced motion.
 */
export function WordScrollHighlight({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.trim().split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const spans = el.querySelectorAll("[data-word]");
        if (spans.length === 0) return;
        gsap.fromTo(
          spans,
          { opacity: 0.28 },
          {
            opacity: 1,
            stagger: 0.06,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              end: "bottom 56%",
              scrub: 0.35,
            },
          }
        );
      });
    }, ref);

    return () => ctx.revert();
  }, [text]);

  return (
    <p ref={ref} className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} data-word className="inline-block mr-[0.26em]">
          {word}
        </span>
      ))}
    </p>
  );
}

/**
 * GSAP ScrollTrigger numeric count-up that extracts numeric digits cleanly
 * while preserving prefixes/suffixes (e.g. "500+" -> counts 0..500 + "+").
 */
export function CountUpStat({
  raw,
  className = "",
}: {
  raw: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const [, prefix, numStr, suffix] = match;
    const target = Number(numStr.replace(/,/g, ""));
    if (!Number.isFinite(target) || target === 0) return;
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.15,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${counter.val.toLocaleString("en-IN", {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals,
            })}${suffix}`;
          },
        });
      });
    }, ref);

    return () => ctx.revert();
  }, [raw]);

  return (
    <span ref={ref} className={className}>
      {raw}
    </span>
  );
}

/**
 * Motion desktop-only magnetic wrapper for hero/key CTAs.
 * Automatically inert on touch devices and prefers-reduced-motion.
 */
export function MagneticAction({
  children,
  className = "",
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(Math.max(-10, Math.min(10, dx * strength)));
    y.set(Math.max(-8, Math.min(8, dy * strength)));
  }

  function onPointerLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      style={{ x: springX, y: springY }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Motion subtle entrance wrapper for interactive tabs / route panels.
 * Never gates LCP hero content.
 */
export function MotionPanel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
