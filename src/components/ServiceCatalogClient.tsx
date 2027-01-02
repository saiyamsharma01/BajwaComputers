"use client";

import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { FramedImage } from "@/components/FramedImage";
import { sfx } from "@/lib/sound";
import { formatWhatsAppUrl } from "@/lib/utils";
import type { Highlight } from "@/types/db";

type TabFilter = "all" | "print_office" | "govt_cyber";

function isContainFrame(svc: Highlight): boolean {
  if (svc.meta?.frame === "contain") return true;
  if (svc.meta?.frame === "cover") return false;
  return /^\/images\/service-(aadhaar|voter|pan|forms|ayushman|exam-results)\.jpg$/i.test(
    svc.image_url || ""
  );
}

export function ServiceCatalogClient({
  services,
  brandName,
  whatsapp,
  compact = false,
  initialQuery = "",
}: {
  services: Highlight[];
  brandName: string;
  whatsapp: string;
  compact?: boolean;
  initialQuery?: string;
}) {
  const [tab, setTab] = useState<TabFilter>("all");
  const [query, setQuery] = useState(initialQuery);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((svc) => {
      const grp = String(svc.meta?.group || "");
      const tabOk = tab === "all" || grp === tab;
      const qOk =
        !q ||
        svc.title.toLowerCase().includes(q) ||
        svc.description.toLowerCase().includes(q) ||
        svc.subtitle.toLowerCase().includes(q);
      return tabOk && qOk;
    });
  }, [services, tab, query]);

  const visualServices = filtered.filter((s) => Boolean(s.image_url));
  const listServices = filtered.filter((s) => !s.image_url);
  const printCount = services.filter((s) => s.meta?.group === "print_office").length;
  const cyberCount = services.filter((s) => s.meta?.group === "govt_cyber").length;

  const rem4 = visualServices.length % 4;
  const showBannerTile =
    !query.trim() && visualServices.length > 4 && (rem4 === 2 || rem4 === 3);
  const isWideOnXl = rem4 === 2;
  const moreWaHref = formatWhatsAppUrl(
    whatsapp,
    `Hello ${brandName}, I want to ask about document or online government form services.`
  );

  const showListStrip =
    listServices.length > 0 &&
    !(showBannerTile && !query.trim() && listServices.length === 1);

  const bannerHref = compact ? "/services" : moreWaHref || "/contact";
  const bannerIsExternal = !compact && Boolean(moreWaHref);

  const bannerContent = (
    <div className="story-card flex h-full flex-col overflow-hidden bg-teal text-cream">
      <div className="flex min-h-[210px] flex-1 flex-col items-start justify-between p-6">
        <span className="story-sticker font-script rounded-full bg-mustard px-3.5 py-0.5 text-base font-bold text-ink">
          One-stop desk
        </span>
        <div className="my-4 max-w-md">
          <h3 className="font-display text-3xl uppercase leading-[1.04] text-cream sm:text-4xl">
            &amp; many more online services
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-cream/90">
            Income, caste &amp; residence certificates, ticket booking, bill
            payments, scanning, PDF conversion &amp; general digital support.
          </p>
        </div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-mustard">
          {compact ? "Open full catalog" : "Fast & reliable support"}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 border-t-2 border-ink bg-cream-soft px-4 py-3.5 text-ink">
        <div className="min-w-0">
          <p className="font-display truncate text-lg leading-tight text-ink">
            {compact ? "All Services Hub" : "Message Our Counter"}
          </p>
          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-muted">
            {compact
              ? "View complete desk services"
              : "Get document checklist instantly"}
          </p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-tomato text-cream transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );

  return (
    <div>
      {/* Interactive Tab & Search Bar */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter services by category"
          className="flex flex-wrap gap-2.5"
        >
          {(
            [
              ["all", `All (${services.length})`],
              ["print_office", `Print & Docs (${printCount})`],
              ["govt_cyber", `Cyber Cafe (${cyberCount})`],
            ] as [TabFilter, string][]
          ).map(([key, label]) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  sfx.tap();
                  setTab(key);
                }}
                className={`relative min-h-[44px] rounded-full border-2 border-ink px-4 text-xs font-extrabold uppercase tracking-wider transition-colors sm:text-sm ${
                  active ? "text-cream" : "bg-cream-soft text-ink hover:bg-mustard/60"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={compact ? "svc-tab-home" : "svc-tab-page"}
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-teal"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        <search className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Passport, Ayushman, Results..."
            aria-label="Search services"
            className="min-h-[46px] w-full rounded-full border-2 border-ink bg-cream-soft pl-11 pr-10 text-sm font-medium text-ink shadow-[3px_3px_0_#2B1B17] transition-shadow focus:shadow-[4px_4px_0_#C23824] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center text-ink hover:text-tomato"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </search>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="story-card bg-cream-soft py-12 text-center">
          <p className="font-display text-2xl uppercase text-ink">
            No matching service found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try searching &ldquo;Passport&rdquo;, &ldquo;Ayushman&rdquo;,
            &ldquo;Result&rdquo;, or &ldquo;Photostat&rdquo;.
          </p>
        </div>
      ) : (
        <div key={`${tab}-${query}`} className="space-y-8">
          {visualServices.length > 0 && (
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border-2 border-ink bg-pink px-3.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-ink">
                  Printing, Binding &amp; Govt. Desk
                </span>
                <span className="text-xs font-bold text-muted">
                  Tap any card to ask / apply on WhatsApp
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visualServices.map((svc, idx) => {
                  const contain = isContainFrame(svc);
                  const waHref = formatWhatsAppUrl(
                    whatsapp,
                    `Hello ${brandName}, I want help with ${svc.title}. Please share required documents and timing.`
                  );
                  const cardInner = (
                    <div
                      className={`story-card flex h-full flex-col overflow-hidden bg-cream-soft ${
                        idx % 3 === 0 ? "lg:-rotate-[0.6deg]" : idx % 3 === 2 ? "lg:rotate-[0.6deg]" : ""
                      }`}
                    >
                      <FramedImage
                        src={svc.image_url!}
                        alt={svc.title}
                        aspectClass="aspect-square"
                        targetRatio={1}
                        fit={
                          svc.meta?.frame === "cover"
                            ? "cover"
                            : contain
                            ? "contain"
                            : "auto"
                        }
                        bgClass={contain ? "bg-white" : "bg-cream-deep"}
                        paddingClass="p-3"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        imgClassName="transition-transform duration-500 group-hover:scale-105"
                      />

                      <div className="flex flex-1 items-center justify-between gap-3 border-t-2 border-ink bg-cream-soft px-4 py-3.5">
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-teal">
                            {svc.subtitle || "Service"}
                          </span>
                          <h3 className="font-display mt-0.5 truncate text-lg leading-tight text-ink">
                            {svc.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                            {svc.description}
                          </p>
                        </div>
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-mustard text-ink transition-colors group-hover:bg-tomato group-hover:text-cream">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  );

                  return (
                    <article key={svc.id} className="group h-full">
                      {waHref ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => sfx.tap()}
                          aria-label={`Ask or apply for ${svc.title} on WhatsApp`}
                          className="block h-full"
                        >
                          {cardInner}
                        </a>
                      ) : (
                        <Link
                          href="/contact"
                          onClick={() => sfx.tap()}
                          className="block h-full"
                        >
                          {cardInner}
                        </Link>
                      )}
                    </article>
                  );
                })}

                {showBannerTile && (
                  <article
                    className={`group h-full ${
                      isWideOnXl ? "sm:col-span-2 lg:col-span-1 xl:col-span-2" : ""
                    }`}
                  >
                    {bannerIsExternal ? (
                      <a
                        href={bannerHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sfx.tap()}
                        className="block h-full"
                      >
                        {bannerContent}
                      </a>
                    ) : (
                      <Link
                        href={bannerHref}
                        onClick={() => sfx.tap()}
                        className="block h-full"
                      >
                        {bannerContent}
                      </Link>
                    )}
                  </article>
                )}
              </div>
            </div>
          )}

          {showListStrip && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listServices.map((svc, idx) => {
                const waHref = formatWhatsAppUrl(
                  whatsapp,
                  `Hello ${brandName}, I need help with ${svc.title}. Please share required documents and timing.`
                );
                return (
                  <article
                    key={svc.id}
                    className="story-card group flex flex-col justify-between bg-cream-soft p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-ink bg-mustard text-ink">
                          <DynamicIcon name={svc.icon_name} className="h-4 w-4" />
                        </span>
                        <span className="mono-index text-xs font-bold text-muted">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <h3 className="font-display mt-5 text-2xl uppercase text-ink">
                        {svc.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {svc.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t-2 border-ink/15 pt-4">
                      {waHref ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => sfx.tap()}
                          className="editorial-link text-sm font-bold text-tomato"
                        >
                          <span>Ask / Apply</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          href="/contact"
                          onClick={() => sfx.tap()}
                          className="editorial-link text-sm font-bold text-teal"
                        >
                          <span>Contact desk</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
