"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FramedImage } from "@/components/FramedImage";
import { sfx } from "@/lib/sound";
import type { GalleryItem } from "@/types/db";

const TILTS = ["lg:-rotate-1", "lg:rotate-1", "lg:-rotate-[0.8deg]"];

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
          className="carousel-track touch-pan-x pb-2"
        >
          {items.map((item, idx) => (
            <figure
              key={item.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${items.length}`}
              className="carousel-slide px-1"
            >
              <div className="story-card overflow-hidden bg-cream-soft">
                <FramedImage
                  src={item.image_url}
                  alt={item.title}
                  aspectClass="aspect-[4/3]"
                  targetRatio={4 / 3}
                  fit="cover"
                  sizes="100vw"
                />
                <figcaption className="flex items-center justify-between gap-3 border-t-2 border-ink bg-cream-soft px-4 py-3">
                  <span className="font-display text-base text-ink">
                    {item.title}
                  </span>
                  <span className="rounded-full border border-ink bg-mustard px-2.5 py-0.5 text-[11px] font-bold text-ink">
                    {item.album}
                  </span>
                </figcaption>
              </div>
            </figure>
          ))}
        </div>

        {items.length > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <span className="mono-index text-xs font-bold text-ink">
              {String(activeIdx + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  goTo(activeIdx - 1);
                }}
                aria-label="Previous photo"
                className="story-btn grid h-11 w-11 place-items-center bg-cream-soft text-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.tap();
                  goTo(activeIdx + 1);
                }}
                aria-label="Next photo"
                className="story-btn grid h-11 w-11 place-items-center bg-tomato text-cream"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Tactile Photo Grid */}
      <div className="hidden gap-7 md:grid md:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <figure
            key={item.id}
            className={`story-card group overflow-hidden bg-cream-soft ${
              TILTS[idx % TILTS.length]
            }`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-deep">
              <FramedImage
                src={item.image_url}
                alt={item.title}
                aspectClass="h-full"
                targetRatio={4 / 3}
                fit="cover"
                sizes="(max-width: 1024px) 50vw, 33vw"
                imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>
            <figcaption className="flex items-center justify-between gap-3 border-t-2 border-ink bg-cream-soft px-4 py-3.5">
              <span className="font-display text-lg text-ink">
                {item.title}
              </span>
              <span className="shrink-0 rounded-full border border-ink bg-pink px-2.5 py-0.5 text-[11px] font-bold text-ink">
                {item.album}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
