"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

const PRELOADER_WORDS = ["Learn", "Build", "Solve"];

/**
 * First-visit-only cinematic dual-curtain preloader (~1.4s, desktop >= 1024px only).
 * Features letter-by-letter masked serif animation + rotating editorial subtitle.
 * Never runs on /check-result, /verify-employee, /shop, or /admin.
 */
export function EditorialPreloader({
  brandName = "Bajwa Computers",
}: {
  brandName?: string;
}) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    if (
      pathname.startsWith("/check-result") ||
      pathname.startsWith("/verify-employee") ||
      pathname.startsWith("/shop") ||
      pathname.startsWith("/admin")
    ) {
      return;
    }
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("bc_preloader_seen")) return;
      sessionStorage.setItem("bc_preloader_seen", "1");
    } catch {
      return;
    }

    setVisible(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const wordTimer = window.setInterval(() => {
      setWordIdx((i) => (i + 1) % PRELOADER_WORDS.length);
    }, 390);

    const start = performance.now();
    const duration = 1220;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setVisible(false), 180);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(wordTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname]);

  const words = brandName.split(" ");
  let charCounter = 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="bc-cinematic-preloader"
          onClick={() => setVisible(false)}
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-[100] cursor-pointer overflow-hidden text-milk"
        >
          {/* Top Cinema Shutter Curtain */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="grain-surface absolute inset-x-0 top-0 h-1/2 bg-brandy"
          />
          {/* Bottom Cinema Shutter Curtain */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
            className="grain-surface absolute inset-x-0 bottom-0 h-1/2 bg-brandy"
          />

          {/* Ambient Breathing Flamingo Plume Glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 0.22, scale: 1.1 }}
            exit={{ opacity: 0, scale: 1.3 }}
            transition={{ duration: 1.6, ease: "easeOut" }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-flamingo blur-3xl"
          />

          {/* Center Cinematic Title & Hairline */}
          <motion.div
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 py-10 sm:px-10"
          >
            {/* Top Meta */}
            <div className="flex w-full max-w-[1440px] items-center justify-between text-xs text-custard/85">
              <motion.span
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.5 }}
                className="font-medium"
              >
                ISO 9001-2015 Certified
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.5 }}
                className="font-medium"
              >
                Batala · Punjab
              </motion.span>
            </div>

            {/* Center Letter-by-Letter Masked Serif Title Reveal */}
            <div className="flex flex-col items-center text-center">
              <div
                className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-1"
                style={{ perspective: "800px" }}
              >
                {words.map((word, wIdx) => (
                  <span
                    key={`${word}-${wIdx}`}
                    className="inline-flex overflow-hidden py-1"
                  >
                    {word.split("").map((char, cIdx) => {
                      const order = charCounter++;
                      return (
                        <motion.span
                          key={`${wIdx}-${cIdx}`}
                          initial={{
                            y: "115%",
                            opacity: 0,
                            rotateX: 48,
                            filter: "blur(6px)",
                          }}
                          animate={{
                            y: "0%",
                            opacity: 1,
                            rotateX: 0,
                            filter: "blur(0px)",
                          }}
                          transition={{
                            delay: 0.08 + order * 0.032,
                            duration: 0.62,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`inline-block font-display text-5xl leading-none tracking-tight sm:text-7xl md:text-8xl ${
                            wIdx === 1 ? "italic text-custard" : "text-milk"
                          }`}
                        >
                          {char}
                        </motion.span>
                      );
                    })}
                  </span>
                ))}
              </div>

              {/* Rotating Editorial Word Strip */}
              <div className="mt-5 flex items-center gap-2.5 text-sm text-milk/90 sm:text-base">
                <span className="text-milk/70">A place to</span>
                <span className="relative inline-flex h-7 min-w-[4.6rem] items-center justify-center overflow-hidden border-b border-flamingo">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={PRELOADER_WORDS[wordIdx]}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display text-xl italic text-custard"
                    >
                      {PRELOADER_WORDS[wordIdx]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </div>

              {/* Progress Beam */}
              <div className="mt-8 h-[2px] w-56 overflow-hidden bg-milk/20 sm:w-72">
                <div
                  className="h-full bg-gradient-to-r from-custard via-flamingo to-milk transition-all duration-100 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Bottom Live Counter & Skip Hint */}
            <div className="flex w-full max-w-[1440px] items-end justify-between">
              <span className="text-xs text-milk/60">Tap to skip</span>
              <span className="mono-index font-display text-4xl leading-none text-custard sm:text-5xl">
                {String(progress).padStart(2, "0")}
                <span className="ml-1 text-lg text-flamingo">%</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Top hairline reading progress indicator (Flamingo Plume → Brandy Brown).
 */
export function CircuitProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-flamingo via-brandy to-flamingo pointer-events-none"
    />
  );
}

/**
 * Subtle desktop ambient Flamingo Plume spotlight following the cursor.
 * Never runs on form/table routes (/check-result, /verify-employee, /contact, /shop, /admin).
 */
export function AmbientCursorGlow() {
  const pathname = usePathname();
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const sx = useSpring(x, { stiffness: 90, damping: 24 });
  const sy = useSpring(y, { stiffness: 90, damping: 24 });
  const [enabled, setEnabled] = useState(false);

  const disabledRoute =
    pathname.startsWith("/check-result") ||
    pathname.startsWith("/verify-employee") ||
    pathname.startsWith("/contact") ||
    pathname.startsWith("/shop") ||
    pathname.startsWith("/admin");

  useEffect(() => {
    if (disabledRoute) {
      setEnabled(false);
      return;
    }
    const fine = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!fine) return;
    setEnabled(true);
    const onMove = (e: MouseEvent) => {
      x.set(e.clientX - 180);
      y.set(e.clientY - 180);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [x, y, disabledRoute]);

  if (!enabled || disabledRoute) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-30 h-[360px] w-[360px] rounded-full bg-flamingo/[0.06] blur-3xl"
    />
  );
}

/**
 * GSAP SplitText line reveal (autoSplit: true, tween returned inside onSplit).
 * Never use on forms, prices, or result tables.
 */
export function SplitTextReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 100,
              opacity: 0,
              duration: 0.85,
              stagger: 0.09,
              ease: "expo.out",
              clearProps: "transform,opacity",
              scrollTrigger: {
                trigger: el,
                start: "top 82%",
                once: true,
              },
            });
          },
        });
      });
    }, ref);
    return () => {
      split?.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Upward clip-path wipe reveal for editorial sections and media frames.
 */
export function ClipWipeReveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          el,
          {
            clipPath: "inset(14% 0% 0% 0%)",
            y: 28,
            opacity: 0,
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            opacity: 1,
            duration: 0.9,
            delay,
            ease: "expo.out",
            clearProps: "clipPath,transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              once: true,
            },
          }
        );
      });
    }, ref);
    return () => ctx.revert();
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Subtle spring magnetic wrapper for desktop CTAs.
 */
export function MagneticWrap({
  children,
  className = "",
  strength = 0.22,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 20 });
  const sy = useSpring(my, { stiffness: 260, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const fine = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!fine) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    my.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Smooth desktop-only scroll parallax container.
 */
export function ParallaxStage({
  children,
  className = "",
  amount = 24,
}: {
  children: React.ReactNode;
  className?: string;
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          gsap.fromTo(
            el,
            { y: amount },
            {
              y: -amount,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        }
      );
    }, ref);
    return () => ctx.revert();
  }, [amount]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/**
 * Interactive 3D hover lift + tilt card for showcase moments.
 */
export function FloatLiftCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
