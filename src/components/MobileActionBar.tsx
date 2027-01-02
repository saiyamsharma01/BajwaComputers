"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MessageCircle, Phone } from "lucide-react";
import { sfx } from "@/lib/sound";
import { formatTelUrl, formatWhatsAppUrl } from "@/lib/utils";
import type { SiteSettings } from "@/types/db";

const HIDDEN_PREFIXES = [
  "/admin",
  "/contact",
  "/check-result",
  "/verify-employee",
  "/shop",
];

/**
 * Thumb-reachable sticky bottom action bar for mobile viewports (< lg).
 * Automatically hidden on form/portal routes so it never obscures inputs or submits.
 */
export function MobileActionBar({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  const telHref = formatTelUrl(settings.phone);
  const waHref = formatWhatsAppUrl(
    settings.whatsapp,
    `Hello ${settings.brand_name}, I would like to enquire about upcoming batches.`
  );

  if (!telHref && !waHref) return null;

  return (
    <div
      role="region"
      aria-label="Quick contact actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-cream pb-safe-bar lg:hidden"
    >
      <div className="grid grid-cols-3 divide-x-2 divide-ink">
        {telHref ? (
          <a
            href={telHref}
            onClick={() => sfx.tap()}
            className="tap-press flex min-h-[56px] flex-col items-center justify-center gap-0.5 bg-mustard text-ink"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-extrabold uppercase tracking-wide">
              Call
            </span>
          </a>
        ) : (
          <span />
        )}

        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sfx.tap()}
            className="tap-press flex min-h-[56px] flex-col items-center justify-center gap-0.5 bg-tomato text-cream"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-extrabold uppercase tracking-wide">
              WhatsApp
            </span>
          </a>
        ) : (
          <span />
        )}

        <Link
          href="/courses"
          onClick={() => sfx.tap()}
          className="tap-press flex min-h-[56px] flex-col items-center justify-center gap-0.5 bg-cream-soft text-ink"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span className="text-[11px] font-extrabold uppercase tracking-wide">
            Courses
          </span>
        </Link>
      </div>
    </div>
  );
}
