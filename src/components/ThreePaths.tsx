"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

interface PathItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  href: string;
  cta: string;
  image: string;
  alt: string;
}

const PATHS: PathItem[] = [
  {
    id: "learn",
    index: "01",
    title: "Learn",
    summary:
      "Practical computer training from basic office work to Photoshop, coding, typing, and AI tools.",
    href: "/courses",
    cta: "Explore courses",
    image: "/images/campus-1.jpg",
    alt: "Students learning at Bajwa Computers classroom",
  },
  {
    id: "buy",
    index: "02",
    title: "Buy",
    summary:
      "Books, study notes, and essential computer accessories ready for pickup or local delivery.",
    href: "/shop",
    cta: "Visit the shop",
    image: "/images/center-accessories-wall.jpg",
    alt: "Computer accessories wall inside Bajwa Computers",
  },
  {
    id: "help",
    index: "03",
    title: "Get help",
    summary:
      "Printing, lamination, spiral binding, online forms, and dependable cyber cafe services under one roof.",
    href: "/services",
    cta: "View services",
    image: "/images/center-print-desk.jpg",
    alt: "Printing and online services desk at Bajwa Computers",
  },
];

const TILTS = ["lg:-rotate-1", "lg:rotate-1", "lg:-rotate-1"];

export function ThreePaths() {
  const [activeId, setActiveId] = useState<string>("learn");

  return (
    <div className="grid gap-6 lg:flex lg:min-h-[460px] lg:gap-5">
      {PATHS.map((item, idx) => {
        const active = item.id === activeId;
        return (
          <Link
            key={item.id}
            href={item.href}
            onMouseEnter={() => setActiveId(item.id)}
            onFocus={() => setActiveId(item.id)}
            className={`story-card group relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-cream-soft transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-[460px] ${
              TILTS[idx % TILTS.length]
            } ${active ? "lg:flex-[2.2]" : "lg:flex-1"}`}
          >
            <Image
              src={item.image}
              alt={item.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              className={`object-cover transition-transform duration-700 ${
                active ? "scale-105 opacity-100" : "opacity-90 lg:opacity-75"
              }`}
            />
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${
                active
                  ? "bg-gradient-to-t from-espresso/92 via-espresso/55 to-espresso/20"
                  : "bg-gradient-to-t from-espresso/90 via-espresso/65 to-espresso/45"
              }`}
              aria-hidden="true"
            />

            <div className="relative flex items-center justify-between p-6 text-milk">
              <span className="mono-index text-xs text-mocha">
                {item.index}
              </span>
              <ArrowUpRight
                className={`h-5 w-5 transition-transform duration-300 ${
                  active ? "translate-x-0.5 -translate-y-0.5 text-milk" : "text-milk/80"
                }`}
                aria-hidden="true"
              />
            </div>

            <div className="relative mt-auto p-6 text-milk sm:p-8">
              <h3 className="font-display text-3xl text-milk sm:text-4xl">
                {item.title}
              </h3>
              <p
                className={`mt-2 max-w-md text-sm leading-relaxed text-milk/90 transition-opacity duration-300 sm:text-base ${
                  active ? "opacity-100" : "lg:opacity-80"
                }`}
              >
                {item.summary}
              </p>
              <span className="editorial-link mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-mocha">
                <span>{item.cta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
