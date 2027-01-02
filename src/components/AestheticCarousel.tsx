"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sound";

export interface AestheticSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  caption: string;
}

const DEFAULT_SLIDES: AestheticSlide[] = [
  {
    id: "coding-craft",
    src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85",
    alt: "Minimalist laptop displaying clean code on a warm desk",
    eyebrow: "Programming & AI",
    title: "Code built step by step",
    caption: "HTML, CSS, JavaScript, Python, and modern AI workflows taught hands-on.",
  },
  {
    id: "office-workspace",
    src: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=1200&q=85",
    alt: "Person working smoothly on a laptop at a clean table",
    eyebrow: "Practical training",
    title: "Everyday computer confidence",
    caption: "MS Office, typing in English, Hindi & Punjabi, and real office documentation.",
  },
  {
    id: "studio-desk",
    src: "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?auto=format&fit=crop&w=1200&q=85",
    alt: "Warm editorial desk with laptop, notebook, and coffee cup",
    eyebrow: "Calm workspace",
    title: "Focused, clutter-free learning",
    caption: "Structured daily batches designed for students, parents, and working learners.",
  },
  {
    id: "team-learning",
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85",
    alt: "Students collaborating around laptops at a wooden table",
    eyebrow: "Guided batches",
    title: "Learn together with mentors",
    caption: "Small groups where every question gets answered at your own pace.",
  },
  {
    id: "developer-station",
    src: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=85",
    alt: "Close-up of a developer laptop screen in soft studio lighting",
    eyebrow: "Web & design",
    title: "From basics to creative work",
    caption: "Photoshop, web design, and digital tools that prepare you for real jobs.",
  },
  {
    id: "modern-study",
    src: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&w=1200&q=85",
    alt: "Clean bright laptop desk ideal for online services and study",
    eyebrow: "Cyber cafe & docs",
    title: "Online services made simple",
    caption: "Printouts, scanning, lamination, spiral binding, and government form support.",
  },
];

export function AestheticCarousel({
  slides = DEFAULT_SLIDES,
}: {
  slides?: AestheticSlide[];
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || slides.length === 0) return;
      const wrapped = (index + slides.length) % slides.length;
      const card = track.children[wrapped] as HTMLElement | undefined;
      if (card) {
        track.scrollTo({
          left: card.offsetLeft - track.offsetLeft,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      }
      setActiveIndex(wrapped);
    },
    [slides.length]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || slides.length <= 1) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const firstCard = track.children[0] as HTMLElement | undefined;
        if (!firstCard || firstCard.offsetWidth === 0) return;
        const step = firstCard.offsetWidth + 20;
        const idx = Math.round(track.scrollLeft / step);
        if (idx >= 0 && idx < slides.length) {
          setActiveIndex(idx);
        }
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
    };
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      scrollToSlide((activeIndex + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, activeIndex, slides.length, scrollToSlide]);

  const progressPct = ((activeIndex + 1) / slides.length) * 100;

  return (
    <div
      aria-roledescription="carousel"
      aria-label="Aesthetic workspace and learning gallery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="space-y-6"
    >
      {/* Track */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4 pt-2 sm:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, idx) => (
          <motion.article
            key={slide.id}
            whileHover={{ y: -6 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`story-card group relative w-[88%] shrink-0 snap-start overflow-hidden bg-cream-soft sm:w-[62%] lg:w-[42%] ${
              idx % 2 === 0 ? "sm:-rotate-1" : "sm:rotate-1"
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-espresso">
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(max-width: 640px) 86vw, (max-width: 1024px) 62vw, 42vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
                loading={idx < 2 ? "eager" : "lazy"}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-95"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 text-milk sm:p-6">
                <p className="text-xs font-semibold text-flamingo">
                  {slide.eyebrow}
                </p>
                <h3 className="font-display mt-1 text-2xl leading-tight text-milk sm:text-3xl">
                  {slide.title}
                </h3>
                <div className="mt-3 h-[2px] w-10 origin-left bg-flamingo transition-all duration-500 group-hover:w-24" />
                <p className="mt-2.5 text-sm leading-relaxed text-milk/90 transition-transform duration-500 group-hover:translate-y-0">
                  {slide.caption}
                </p>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Controls & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 hairline-t">
        <div className="flex items-center gap-4">
          <span className="mono-index text-xs font-medium text-brandy">
            0{activeIndex + 1} / 0{slides.length}
          </span>
          <div className="h-[2px] w-32 overflow-hidden bg-latte/60 sm:w-48">
            <div
              className="h-full bg-brandy transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              sfx.tap();
              setPaused((p) => !p);
            }}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            className="story-btn grid h-11 w-11 place-items-center bg-cream-soft text-ink hover:bg-mustard"
          >
            {paused ? (
              <Play className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Pause className="h-4 w-4" aria-hidden="true" />
            )}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              sfx.tap();
              scrollToSlide(activeIndex - 1);
            }}
            aria-label="Previous image"
            className="story-btn grid h-11 w-11 place-items-center bg-cream-soft text-ink hover:bg-pink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              sfx.tap();
              scrollToSlide(activeIndex + 1);
            }}
            aria-label="Next image"
            className="story-btn grid h-11 w-11 place-items-center bg-tomato text-cream"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
