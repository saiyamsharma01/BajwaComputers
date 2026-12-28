"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { DynamicIcon } from "@/components/DynamicIcon";
import { formatWhatsAppUrl } from "@/lib/utils";
import type { Highlight } from "@/types/db";

type TabFilter = "all" | "print_office" | "govt_cyber";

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

  const posterServices = filtered.filter((s) => Boolean(s.image_url));
  const listServices = filtered.filter((s) => !s.image_url);
  const visibleList = compact ? listServices.slice(0, 9) : listServices;
  const printCount = services.filter((s) => s.meta?.group === "print_office").length;
  const cyberCount = services.filter((s) => s.meta?.group === "govt_cyber").length;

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
        <div key={`${tab}-${query}`} className="panel-enter space-y-10">
          {/* Featured Visual Poster Cards (Aadhaar, Voter ID, PAN) */}
          {posterServices.length > 0 && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="mono-index text-[10px] uppercase text-accent">
                  Featured ID Card Services
                </span>
                <span className="mono-index text-[10px] uppercase text-muted">
                  Tap poster to apply on WhatsApp
                </span>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {posterServices.map((svc) => {
                  const waHref = formatWhatsAppUrl(
                    whatsapp,
                    `Hello ${brandName}, I want to apply for ${svc.title}. Please share required documents and timing.`
                  );
                  const cardInner = (
                    <div className="flex h-full flex-col overflow-hidden border border-rule bg-paper-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:border-cobalt group-hover:shadow-lg">
                      <div className="relative aspect-[3/5] w-full overflow-hidden bg-white">
                        <Image
                          src={svc.image_url!}
                          alt={svc.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-rule bg-white px-5 py-4">
                        <div className="min-w-0">
                          <h3 className="font-display text-xl text-primary">
                            {svc.title}
                          </h3>
                          <p className="truncate text-xs text-muted">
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
                    <article key={svc.id} className="group">
                      {waHref ? (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Apply for ${svc.title} on WhatsApp`}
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
              </div>
            </div>
          )}

          {/* Remaining Services Hairline Matrix */}
          {visibleList.length > 0 && (
            <div className="grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-3 border border-rule">
              {visibleList.map((svc, idx) => {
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
          )}
        </div>
      )}

      {compact && listServices.length > 9 && (
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-muted">
            Showing {visibleList.length + posterServices.length} of {filtered.length} services.
          </p>
          <Link
            href="/services"
            className="tap-press inline-flex min-h-[46px] items-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt"
          >
            <span>Open Full Services Hub</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
