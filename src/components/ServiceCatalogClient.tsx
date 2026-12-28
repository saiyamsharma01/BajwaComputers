"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { formatWhatsAppUrl } from "@/lib/utils";
import type { Highlight } from "@/types/db";

type TabFilter = "all" | "print_office" | "govt_cyber";

function isPortraitPoster(svc: Highlight): boolean {
  if (svc.meta?.frame === "contain") return true;
  if (svc.meta?.frame === "cover") return false;
  return /^\/images\/service-(aadhaar|voter|pan)\.jpg$/i.test(svc.image_url || "");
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

  // Balance a 4-column desktop grid (e.g., 11 tiles + 1 CTA tile = 12, or 7 + 1 = 8)
  const showMoreTile =
    !query.trim() && visualServices.length > 4 && visualServices.length % 4 === 3;
  const moreWaHref = formatWhatsAppUrl(
    whatsapp,
    `Hello ${brandName}, I want to ask about document or online government form services.`
  );

  return (
    <div>
      {/* Interactive Tab & Search Bar */}
      <div className="mb-8 flex flex-col gap-4 pb-5 hairline-b md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter services by category"
          className="flex flex-wrap gap-2"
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
                onClick={() => setTab(key)}
                className={`tap-press mono-index min-h-[42px] px-4 text-[11px] uppercase transition-colors ${
                  active
                    ? "bg-primary text-white"
                    : "border border-rule bg-paper-soft text-ink hover:border-cobalt hover:text-cobalt"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <search className="relative w-full md:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Passport, PAN, Spiral..."
            aria-label="Search services"
            className="min-h-[44px] w-full border border-rule bg-white pl-10 pr-9 text-sm text-ink transition-colors focus:border-cobalt focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-muted hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </search>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center hairline-b">
          <p className="font-display text-2xl text-primary">
            No matching service found
          </p>
          <p className="mt-1 text-sm text-muted">
            Try searching &ldquo;Passport&rdquo;, &ldquo;PAN&rdquo;, &ldquo;Photostat&rdquo;, or &ldquo;Form&rdquo;.
          </p>
        </div>
      ) : (
        <div key={`${tab}-${query}`} className="panel-enter space-y-8">
          {/* Uniform Equal-Size Visual Service Grid (all cards share exact aspect-square frame & matching footer height) */}
          {visualServices.length > 0 && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="mono-index text-[10px] uppercase text-accent">
                  Printing, Binding &amp; Govt. Desk
                </span>
                <span className="mono-index text-[10px] uppercase text-muted">
                  Tap any card to ask / apply on WhatsApp
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visualServices.map((svc) => {
                  const contain = isPortraitPoster(svc);
                  const waHref = formatWhatsAppUrl(
                    whatsapp,
                    `Hello ${brandName}, I want help with ${svc.title}. Please share required documents and timing.`
                  );
                  const cardInner = (
                    <div className="flex h-full flex-col overflow-hidden border border-rule bg-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-cobalt group-hover:shadow-lg">
                      <div
                        className={`relative aspect-square w-full overflow-hidden ${
                          contain ? "bg-paper-soft p-2.5" : "bg-paper-soft"
                        }`}
                      >
                        {contain ? (
                          <div className="relative h-full w-full overflow-hidden">
                            <Image
                              src={svc.image_url!}
                              alt={svc.title}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                              className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <Image
                            src={svc.image_url!}
                            alt={svc.title}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            loading="lazy"
                          />
                        )}
                      </div>

                      <div className="flex flex-1 items-center justify-between gap-3 border-t border-rule bg-white px-4 py-3.5">
                        <div className="min-w-0">
                          <span className="mono-index block text-[10px] uppercase text-muted">
                            {svc.subtitle || "Service"}
                          </span>
                          <h3 className="font-display mt-0.5 truncate text-lg leading-tight text-primary">
                            {svc.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                            {svc.description}
                          </p>
                        </div>
                        <span className="grid h-9 w-9 shrink-0 place-items-center bg-primary text-white transition-colors group-hover:bg-accent">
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
                          aria-label={`Ask or apply for ${svc.title} on WhatsApp`}
                          className="block h-full"
                        >
                          {cardInner}
                        </a>
                      ) : (
                        <Link href="/contact" className="block h-full">
                          {cardInner}
                        </Link>
                      )}
                    </article>
                  );
                })}

                {/* Symmetrical 12th/8th tile matching exact card height */}
                {showMoreTile && (
                  <article className="group h-full">
                    {compact ? (
                      <Link href="/services" className="block h-full">
                        <div className="flex h-full flex-col overflow-hidden border border-primary bg-primary text-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-cobalt group-hover:bg-cobalt group-hover:shadow-lg">
                          <div className="flex aspect-square w-full flex-col items-start justify-between p-6">
                            <span className="mono-index text-[10px] uppercase text-amber-300">
                              One Stop Desk
                            </span>
                            <div>
                              <h3 className="font-display text-3xl leading-[1.08] text-white">
                                &amp; Many More Services
                              </h3>
                              <p className="mt-3 text-xs leading-relaxed text-slate-200">
                                Form filling, scanning, PDF conversion, Ayushman Card, certificates &amp; exam portals.
                              </p>
                            </div>
                            <span className="mono-index text-[10px] uppercase text-amber-300">
                              Open Full Catalog
                            </span>
                          </div>
                          <div className="flex flex-1 items-center justify-between gap-3 border-t border-white/15 px-4 py-3.5">
                            <div className="min-w-0">
                              <span className="mono-index block text-[10px] uppercase text-slate-300">
                                Full List
                              </span>
                              <p className="font-display mt-0.5 truncate text-lg leading-tight text-white">
                                All Services Hub
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-xs text-slate-300">
                                View complete desk services
                              </p>
                            </div>
                            <span className="grid h-9 w-9 shrink-0 place-items-center bg-accent text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    ) : moreWaHref ? (
                      <a
                        href={moreWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-full"
                      >
                        <div className="flex h-full flex-col overflow-hidden border border-primary bg-primary text-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-cobalt group-hover:bg-cobalt group-hover:shadow-lg">
                          <div className="flex aspect-square w-full flex-col items-start justify-between p-6">
                            <span className="mono-index text-[10px] uppercase text-amber-300">
                              One Stop Desk
                            </span>
                            <div>
                              <h3 className="font-display text-3xl leading-[1.08] text-white">
                                Need Another Service?
                              </h3>
                              <p className="mt-3 text-xs leading-relaxed text-slate-200">
                                Scanning, PDF conversion, file prep, ticket booking, bill payments &amp; more.
                              </p>
                            </div>
                            <span className="mono-index text-[10px] uppercase text-amber-300">
                              Fast &amp; Reliable Support
                            </span>
                          </div>
                          <div className="flex flex-1 items-center justify-between gap-3 border-t border-white/15 px-4 py-3.5">
                            <div className="min-w-0">
                              <span className="mono-index block text-[10px] uppercase text-slate-300">
                                WhatsApp Desk
                              </span>
                              <p className="font-display mt-0.5 truncate text-lg leading-tight text-white">
                                Message Our Counter
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-xs text-slate-300">
                                Get document checklist instantly
                              </p>
                            </div>
                            <span className="grid h-9 w-9 shrink-0 place-items-center bg-accent text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </a>
                    ) : (
                      <Link href="/contact" className="block h-full">
                        <div className="flex h-full flex-col overflow-hidden border border-primary bg-primary text-white transition-all duration-300 group-hover:-translate-y-1 group-hover:border-cobalt group-hover:bg-cobalt group-hover:shadow-lg">
                          <div className="flex aspect-square w-full flex-col items-start justify-between p-6">
                            <span className="mono-index text-[10px] uppercase text-amber-300">
                              One Stop Desk
                            </span>
                            <h3 className="font-display text-3xl leading-[1.08] text-white">
                              Need Another Service?
                            </h3>
                            <span className="mono-index text-[10px] uppercase text-amber-300">
                              Contact Desk
                            </span>
                          </div>
                          <div className="flex flex-1 items-center justify-between gap-3 border-t border-white/15 px-4 py-3.5">
                            <p className="font-display truncate text-lg leading-tight text-white">
                              Visit Umarpura Desk
                            </p>
                            <span className="grid h-9 w-9 shrink-0 place-items-center bg-accent text-white">
                              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    )}
                  </article>
                )}
              </div>
            </div>
          )}

          {/* Additional Document & Online Services Hairline Row */}
          {listServices.length > 0 && (
            <div>
              {visualServices.length > 0 && (
                <div className="mb-3 flex items-center justify-between">
                  <span className="mono-index text-[10px] uppercase text-muted">
                    More Online &amp; Government Services
                  </span>
                </div>
              )}
              <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
                {listServices.map((svc, idx) => {
                  const waHref = formatWhatsAppUrl(
                    whatsapp,
                    `Hello ${brandName}, I need help with ${svc.title}. Please share required documents and timing.`
                  );
                  return (
                    <article
                      key={svc.id}
                      className="group flex flex-col justify-between bg-white p-6 transition-colors hover:bg-paper-soft"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="grid h-9 w-9 place-items-center bg-paper text-cobalt transition-colors group-hover:bg-primary group-hover:text-amber-300">
                            <DynamicIcon name={svc.icon_name} className="h-4 w-4" />
                          </span>
                          <span className="mono-index text-[10px] uppercase text-muted">
                            {String(idx + 1).padStart(2, "0")} · {svc.subtitle || "Service"}
                          </span>
                        </div>
                        <h3 className="font-display mt-5 text-2xl text-primary">
                          {svc.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {svc.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between pt-4 hairline-t">
                        {waHref ? (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="editorial-link mono-index text-[11px] font-medium uppercase text-cobalt hover:text-accent"
                          >
                            <span>Ask / Apply</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : (
                          <Link
                            href="/contact"
                            className="editorial-link mono-index text-[11px] font-medium uppercase text-cobalt hover:text-accent"
                          >
                            <span>Contact Desk</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
