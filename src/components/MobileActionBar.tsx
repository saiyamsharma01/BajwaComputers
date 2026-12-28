"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MessageCircle, Phone } from "lucide-react";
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
      className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper-soft/95 backdrop-blur-md pb-safe-bar lg:hidden"
    >
      <div className="grid grid-cols-3 divide-x divide-rule">
        {telHref ? (
          <a
            href={telHref}
            className="tap-press flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-primary"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span className="mono-index text-[10px] font-medium uppercase">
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
            className="tap-press flex min-h-[54px] flex-col items-center justify-center gap-0.5 bg-accent text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span className="mono-index text-[10px] font-medium uppercase">
              WhatsApp
            </span>
          </a>
        ) : (
          <span />
        )}

        <Link
          href="/courses"
          className="tap-press flex min-h-[54px] flex-col items-center justify-center gap-0.5 text-primary"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span className="mono-index text-[10px] font-medium uppercase">
            Courses
          </span>
        </Link>
      </div>
    </div>
  );
}
