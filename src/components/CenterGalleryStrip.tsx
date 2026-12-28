"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ApertureFrame } from "@/components/motion/MotionPrimitives";
import type { GalleryItem } from "@/types/db";

/**
 * Mobile: Horizontal scroll-snap gallery with visible Prev/Next controls & counter.
 * Desktop (md+): Asymmetric editorial 12-column photographic spread.
 */
export function CenterGalleryStrip({ items }: { items: GalleryItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const goTo = useCallback(
    (idx: number) => {
      const track = trackRef.current;
      if (!track) return;
      const wrapped = (idx + items.length) % items.length;
      track.scrollTo({
        left: wrapped * track.clientWidth,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
      setActiveIdx(wrapped);
    },
    [items.length]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length <= 1) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (track.clientWidth === 0) return;
        const idx = Math.round(track.scrollLeft / track.clientWidth);
        if (idx >= 0 && idx < items.length) setActiveIdx(idx);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <>
      {/* Mobile swipeable snap strip */}
      <div className="md:hidden">
        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Center photos"
          className="carousel-track touch-pan-x"
        >
          {items.map((item, idx) => (
            <figure
              key={item.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${items.length}`}
              className="carousel-slide"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  loading="lazy"
                />
              </div>
              <figcaption className="mt-3 flex items-baseline justify-between gap-3 pb-3 hairline-b">
                <span className="text-sm font-semibold text-ink">
                  {item.title}
                </span>
                <span className="mono-index shrink-0 text-[10px] uppercase text-muted">
                  {item.album}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {items.length > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <span className="mono-index text-xs text-muted">
              0{activeIdx + 1} / 0{items.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(activeIdx - 1)}
                aria-label="Previous photo"
                className="tap-press grid h-11 w-11 place-items-center border border-rule text-primary active:bg-paper"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIdx + 1)}
                aria-label="Next photo"
                className="tap-press grid h-11 w-11 place-items-center border border-rule text-primary active:bg-paper"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop asymmetric spread */}
      <div className="hidden gap-6 md:grid md:grid-cols-12">
        {items.map((item, idx) => {
          const spanClass =
            items.length === 2
              ? idx === 0
                ? "md:col-span-7"
                : "md:col-span-5"
              : idx === 0
              ? "md:col-span-8"
              : "md:col-span-4";
          return (
            <figure key={item.id} className={spanClass}>
              <ApertureFrame className="relative aspect-[16/10] w-full overflow-hidden bg-paper">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  sizes="(max-width: 1024px) 55vw, 60vw"
                  className="object-cover"
                  loading="lazy"
                />
              </ApertureFrame>
              <figcaption className="mt-3 flex items-baseline justify-between gap-4 pb-3 hairline-b">
                <span className="text-sm font-semibold text-ink">
                  {item.title}
                </span>
                <span className="mono-index shrink-0 text-[10px] uppercase text-muted">
                  {item.album}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </>
  );
}
