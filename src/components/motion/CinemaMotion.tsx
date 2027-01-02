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

const PRELOADER_WORDS = ["Learn", "Build", "Print", "Solve"];

/**
 * Full-screen Retro Storybook text-animated preloader (1.6s–1.9s).
 * Opens directly on the home page with zero flash, then parts cleanly via dual shutters.
 * Never runs on /check-result, /verify-employee, /shop, or /admin.
 * Honors prefers-reduced-motion and supports tap-to-skip.
 */
export function EditorialPreloader({
  brandName = "Bajwa Computers",
}: {
  brandName?: string;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [visible, setVisible] = useState(isHome);
  const [progress, setProgress] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);

  useEffect(() => {
    if (!isHome) {
      setVisible(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(false);
      return;
    }

    setVisible(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const wordTimer = window.setInterval(() => {
      setWordIdx((i) => (i + 1) % PRELOADER_WORDS.length);
    }, 360);

    const start = performance.now();
    const duration = 1550;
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
  }, [isHome]);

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
          className="fixed inset-0 z-[100] cursor-pointer overflow-hidden text-cream"
        >
          {/* Top Teal Shutter Curtain */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="grain-surface absolute inset-x-0 top-0 h-1/2 border-b-2 border-ink bg-teal"
          />
          {/* Bottom Teal Shutter Curtain */}
          <motion.div
            initial={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="grain-surface absolute inset-x-0 bottom-0 h-1/2 border-t-2 border-ink bg-teal"
          />

          {/* Center Animated Typography Sequence */}
          <motion.div
            exit={{ opacity: 0, scale: 0.94, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full flex-col items-center justify-between px-6 py-10 sm:px-10"
          >
            {/* Top Meta */}
            <div className="flex w-full max-w-[1440px] items-center justify-between text-xs font-extrabold uppercase tracking-wider text-mustard">
              <span>ISO 9001-2015</span>
              <span>Batala · Punjab</span>
            </div>

            {/* Center Bold Bricolage Letter-by-Letter Kinetic Title */}
            <div className="flex flex-col items-center text-center">
              <span className="story-sticker font-script mb-5 inline-block rounded-full bg-pink px-5 py-1 text-xl font-bold text-ink">
                Welcome to
              </span>

              <div
                className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-1"
                style={{ perspective: "900px" }}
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
                            y: "28%",
                            scale: 0.92,
                          }}
                          animate={{
                            y: "0%",
                            scale: 1,
                          }}
                          transition={{
                            delay: order * 0.025,
                            duration: 0.42,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`font-display inline-block text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-7xl md:text-8xl ${
                            wIdx === 1 ? "text-mustard" : "text-cream"
                          }`}
                        >
                          {char}
                        </motion.span>
                      );
                    })}
                  </span>
                ))}
              </div>

              {/* Rotating Action Word Strip */}
              <div className="mt-6 flex items-center gap-3 rounded-full border-2 border-ink bg-cream px-5 py-2 text-sm font-bold text-ink shadow-[4px_4px_0_#2B1B17]">
                <span>Where you</span>
                <span className="relative inline-flex h-7 min-w-[4.5rem] items-center justify-center overflow-hidden rounded-full bg-tomato px-2.5 text-cream">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={PRELOADER_WORDS[wordIdx]}
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "-100%", opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="font-display text-sm font-extrabold uppercase"
                    >
                      {PRELOADER_WORDS[wordIdx]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </div>

              {/* Outlined Mustard Progress Bar */}
              <div className="mt-8 h-4 w-full max-w-[16rem] overflow-hidden rounded-full border-2 border-ink bg-cream p-0.5 shadow-[3px_3px_0_#2B1B17] sm:max-w-xs">
                <div
                  className="h-full rounded-full bg-mustard transition-all duration-75 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Bottom Live Counter */}
            <div className="flex w-full max-w-[1440px] items-end justify-between">
              <span className="text-xs font-semibold text-cream/75">
                Tap anywhere to skip
              </span>
              <span className="font-display text-4xl font-extrabold leading-none text-mustard sm:text-5xl">
                {String(progress).padStart(2, "0")}
                <span className="ml-0.5 text-xl text-pink">%</span>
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

/**
 * Screen-wide GSAP micro-animation engine:
 * - Subtle floating retro sparkle/shape parallax on desktop margins
 * - Scroll-triggered elastic pop on .story-sticker elements
 * - ScrollTrigger.batch wave entrance on .story-card elements
 * Skips /admin, /check-result, /verify-employee, and reduced motion.
 */
export function ScreenMicroMotion() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  const disabled =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/check-result") ||
    pathname.startsWith("/verify-employee");

  useEffect(() => {
    if (disabled) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Subtle floating margin decorations linked to scroll
        gsap.utils.toArray<HTMLElement>("[data-screen-float]").forEach((el, i) => {
          gsap.to(el, {
            y: i % 2 === 0 ? -110 : 110,
            rotation: i % 2 === 0 ? 150 : -150,
            ease: "none",
            scrollTrigger: {
              trigger: document.body,
              start: "top top",
              end: "bottom bottom",
              scrub: 1.0,
            },
          });
        });

        // Elastic micro pop-in for every sticker badge entering view
        ScrollTrigger.batch(".story-sticker", {
          start: "top 92%",
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(
              batch,
              { scale: 0.82, opacity: 0.35 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.55,
                stagger: 0.06,
                ease: "back.out(1.8)",
                clearProps: "transform,opacity",
              }
            );
          },
        });

        // Famous staggered ScrollTrigger.batch wave across every .story-card
        ScrollTrigger.batch(".story-card", {
          start: "top 92%",
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(
              batch,
              { y: 26, opacity: 0.25, scale: 0.97 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.68,
                stagger: 0.06,
                ease: "expo.out",
                clearProps: "transform,opacity",
              }
            );
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [disabled, pathname]);

  if (disabled) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 hidden overflow-hidden xl:block"
    >
      <span
        data-screen-float
        className="absolute left-5 top-[28vh] text-2xl text-tomato/40 select-none"
      >
        ✦
      </span>
      <span
        data-screen-float
        className="absolute right-6 top-[46vh] h-3.5 w-3.5 rounded-full border-2 border-ink/25 bg-mustard/60"
      />
      <span
        data-screen-float
        className="absolute left-8 bottom-[22vh] h-3 w-3 rotate-45 border-2 border-ink/25 bg-pink/60"
      />
      <span
        data-screen-float
        className="absolute right-8 bottom-[30vh] text-xl text-teal/35 select-none"
      >
        ✦
      </span>
    </div>
  );
}

/**
 * Famous Awwwards scroll-scrubbed kinetic text band.
 * Drifts horizontally in direct sync with vertical scroll.
 */
export function KineticScrollBand({
  text = "LEARN ✦ BUILD ✦ PRINT ✦ DESIGN ✦ CODE ✦ SOLVE ✦",
}: {
  text?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          track,
          { xPercent: 0 },
          {
            xPercent: -22,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.7,
            },
          }
        );
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="overflow-hidden border-y-2 border-ink bg-pink py-4 select-none"
    >
      <div
        ref={trackRef}
        className="font-display flex w-max items-center gap-8 whitespace-nowrap text-4xl font-extrabold uppercase tracking-tight text-ink sm:text-6xl"
      >
        <span>{text}</span>
        <span className="italic text-tomato">{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
